// Static Tollgrave model. +Z faces forward. Pivots follow the Tollbearer.
function createSkeletonArcher(T) {
  const ivory=0xffe5b6, shade=0xc99e71, gold=0xe8aa52, brass=0x986039,
    hide=0x623932, dark=0x301e27, iron=0x41455d, black=0x100f1e,
    teal=0x147674, deep=0x103946, fire=0x63fff0, red=0xd34042;
  const materials=new Map(), cube=new T.BoxGeometry(), gem=new T.OctahedronGeometry();
  function group(parent,name,x=0,y=0,z=0){
    const g=new T.Group(); g.name=name; g.position.set(x,y,z); parent?.add(g); return g;
  }
  function mesh(g,geo,c,x=0,y=0,z=0){
    if(!materials.has(c)) materials.set(c,c===fire ? new T.MeshBasicMaterial({color:c}) :
      new T.MeshStandardMaterial({color:c,flatShading:true,side:T.DoubleSide,roughness:.79}));
    const m=new T.Mesh(geo,materials.get(c)); m.position.set(x,y,z); g.add(m); return m;
  }
  function box(g,c,x,y,z,w,h,d,r=0){
    const m=mesh(g,cube,c,x,y,z); m.scale.set(w,h,d); m.rotation.z=r; return m;
  }
  function jewel(g,c,x,y,z,w,h,d){mesh(g,gem,c,x,y,z).scale.set(w,h,d)}
  function bar(g,c,a,b,w,d=w){
    const v=new T.Vector3(...b).sub(new T.Vector3(...a));
    const m=box(g,c,...a,w,v.length(),d);
    m.position.addScaledVector(v,.5); m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
    return m;
  }
  // Cut a polygonal profile in the XY plane.
  function plate(g,c,points,z,d,bevel=0){
    const shape=new T.Shape(points.map(p=>new T.Vector2(...p)));
    return mesh(g,new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1}),c,0,0,z);
  }
  const root=group(null,'Skeleton Archer'), hips=group(root,'hips',0,1.04),
    torso=group(hips,'torso',0,.18), head=group(torso,'head',0,.68,.025);
  // Faceted skull from the flat facial plane through the rounded cranium.
  const half=[[.158,.603],[.302,.495],[.325,.359],[.286,.239],[.319,.183],[.26,.124],[.146,.114]];
  const face=[[0,.628],...half,...half.slice().reverse().map(([x,y])=>[-x,y])];
  plate(head,ivory,face,.402,.062);
  const ring=(w,h,y,z)=>face.map(([u,v])=>{
    // Cheekbones taper away behind the jaw.
    const blend=T.MathUtils.clamp((.32-z)/.34,0,1);
    const radius=.329*Math.sqrt(Math.max(0,1-((v-.37)/.26)**2));
    return [T.MathUtils.lerp(u,Math.sign(u)*radius,blend)*w,(v-.37)*h+y,z];
  });
  const rings=[ring(1,1,.37,.402),ring(1.15,1.21,.392,.272),ring(1.21,1.31,.398,.016),
    ring(1.11,1.18,.39,-.192),ring(.78,.87,.38,-.318),ring(.42,.47,.374,-.383)];
  const vertices=[];
  for(let k=1;k<rings.length;k++){
    const a=rings[k-1],b=rings[k];
    a.forEach((p,i)=>{const j=(i+1)%a.length; vertices.push(...p,...a[j],...b[j],...p,...b[j],...b[i])});
  }
  const back=rings.at(-1);
  back.forEach((p,i)=>vertices.push(...p,...back[(i+1)%back.length],0,.374,-.403));
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.computeVertexNormals();mesh(head,geo,ivory);
  box(head,shade,0,.045,0,.185,.216,.178);
  for(const s of [-1,1])bar(head,ivory,[s*.136,.045,.382],[s*.235,.171,.148],.091,.095);
  box(head,shade,0,.036,.399,.35,.082,.11);
  box(head,black,0,.073,.455,.32,.073,.035);
  for(let j=-2;j<=2;j++){
    box(head,ivory,j*.061,.093,.478,.051,.065,.04);
    box(head,ivory,j*.061,.024,.465,.05,.047,.046);
  }
  plate(head,black,[[0,.225],[-.049,.141],[0,.152],[.049,.141]],.466,.012);
  for(const s of [-1,1]){
    const side=s>0?'L':'R';
    plate(head,black,[[.052,.325],[.22,.386],[.267,.326],[.241,.219],[.127,.196],[.065,.237]].map(([x,y])=>[x*s,y]),.466,.015,.006);
    jewel(head,fire,s*.159,.284,.493,.035,.055,.015);
    bar(head,ivory,[s*.035,.347,.483],[s*.24,.413,.483],.046,.038);
    // Split mantle and belt tails
    const tail=group(torso,'tail'+side,0,.56,-.254);
    plate(tail,s>0?teal:deep,[[.01,.56],[.34,.57],[.48,-.34],[.39,-.23],[.31,-.74],[.19,-.48],[.09,-.67]].map(([x,y])=>[s*x,y-.56]),0,.05);
    tail.rotation.x=.15;
    plate(hips,teal,[[.01,.06],[.21,.06],[.16,-.41],[.11,-.36],[.065,-.56]].map(([x,y])=>[s*x,y]),.197,.04);
    bar(hips,gold,[s*.05,-.31,.242],[s*.161,-.235,.242],.025);
    const leg=group(hips,'leg'+side,s*.139,-.06);
    leg.rotation.z=s*.105; leg.rotation.y=s*.14;
    box(leg,ivory,0,-.205,0,.111,.37,.135);
    box(leg,hide,0,-.135,0,.16,.061,.17);
    const shin=group(leg,'shin'+side,0,-.38);
    box(shin,iron,0,-.03,0,.203,.158,.216);
    jewel(shin,gold,0,-.03,.114,.104,.108,.045);
    for(const k of [-1,1]) box(shin,ivory,k*.044,-.193,0,.054,.222,.084);
    box(shin,hide,0,-.37,0,.198,.212,.228);
    box(shin,brass,0,-.288,0,.218,.054,.244);
    box(shin,dark,0,-.461,.067,.224,.137,.384);
    box(shin,iron,0,-.445,.2,.226,.112,.159);
    box(shin,gold,0,-.484,.23,.229,.034,.106);
    // Tapering ribs wrap around the spine
    for(let i=0;i<3;i++){
      const y=.416-i*.108,x=s*(.264-.026*i);
      bar(torso,ivory,[s*.016,y,.183],[x,y-.062,.128],.061,.073);
      bar(torso,shade,[x,y-.062,.128],[x*.93,y,-.107],.062);
    }
    const arm=group(torso,'arm'+side,s*.34,.5);
    arm.rotation.z=s*(s>0 ? .69 : .25);
    box(arm,ivory,0,-.23,0,.105,.34,.131);
    for(let j=0;j<2;j++){
      const w=.165-j*.034,y=.125-j*.112;
      plate(arm,j?iron:deep,[[-w*.62,y],[w*.62,y],[w,y-.144],[0,y-.204],[-w,y-.144]],-.17,.34,.012);
      for(const k of [-1,1])bar(arm,gold,[0,y-.204,.189],[k*w,y-.144,.189],.025);
    }
    const fore=group(arm,'fore'+side,0,-.38);
    fore.rotation.x=s>0?-1.15:-.49; fore.rotation.z=s>0 ? .03 : -.22;
    box(fore,shade,0,0,0,.144,.132,.149);
    for(const k of [-1,1])box(fore,ivory,k*.044,-.224,0,.062,.403,.085);
    box(fore,hide,0,-.222,0,.178,.228,.185);
    for(const y of [-.119,-.31])box(fore,gold,0,y,0,.19,.04,.198);
    const hand=group(fore,'hand'+side,0,-.449);
    hand.quaternion.copy(fore.quaternion).invert().multiply(arm.quaternion.clone().invert());
    box(hand,shade,0,0,-.04,.151,.17,.102);
    for(let j=0;j<4;j++)box(hand,ivory,0,.066-j*.045,.041,.146,.036,.076);
    box(hand,ivory,-s*.077,.046,.023,.048,.103,.084,s*.47);
    if(s>0) buildBow(hand);
  }
  box(torso,shade,0,.23,0,.112,.6,.13);
  box(torso,ivory,0,.321,.184,.078,.291,.072);
  box(hips,dark,0,-.022,0,.467,.207,.33);
  box(hips,hide,0,.086,0,.563,.129,.411);
  box(hips,gold,0,.084,.222,.157,.154,.048,Math.PI/4);
  jewel(hips,deep,0,.084,.254,.074,.074,.03);
  box(hips,hide,-.297,.004,.063,.167,.201,.214,-.14);
  box(hips,brass,-.296,.036,.18,.063,.062,.028);
  bar(torso,hide,[-.253,.56,.231],[.228,-.026,.231],.092,.045);
  box(torso,deep,0,.561,0,.719,.176,.578,-.086);
  box(torso,teal,0,.509,.021,.685,.109,.596,.106);
  jewel(torso,gold,-.209,.508,.335,.1,.113,.045);
  jewel(torso,fire,-.209,.508,.375,.044,.055,.014);
  const q=group(torso,'quiver',-.105,.327,-.417); q.rotation.z=.84;
  box(q,hide,0,0,0,.322,1.084,.267);
  for(const y of [-.502,.404,.53])box(q,gold,0,y,0,.35,.055,.294);
  box(q,deep,0,.032,-.142,.234,.62,.024);
  jewel(q,gold,0,.04,-.167,.091,.179,.019);
  for(let j=-2;j<=2;j++){
    const arrow=group(q,'arrow',j*.055,.53,j%2*.066);arrow.rotation.z=j*.112;
    const h=.588-Math.abs(j)*.045;
    box(arrow,brass,0,h/2,0,.028,h,.028);
    for(const s of [-1,1])plate(arrow,s>0?red:0x922338,[[0,h-.245],[s*.052,h-.179],[s*.052,h+.01],[0,h-.04]],-.014,.028);
    box(arrow,ivory,0,h,0,.033,.06,.032);
  }
  function buildBow(hand){
    const bow=group(hand,'recurve',0,0,.004);bow.rotation.z=-.087;bow.rotation.y=-.10;
    box(bow,dark,0,0,0,.086,.45,.083);
    for(const s of [-1,1]){
      const profile=[[.043,.142],[.163,.356],[.153,.537],[.04,.787],[-.176,1.031],[-.163,1.218],[-.279,1.043],[-.054,.737],[.057,.506],[.065,.378],[-.042,.15]];
      plate(bow,hide,profile.map(([x,y])=>[x,y*s]),-.039,.078,.009);
      for(let i=0;i<5;i++){
        const [x,y]=profile[i],[u,v]=profile[i+1];
        bar(bow,gold,[x,y*s,0],[u,v*s,0],.026,.104);
      }
      plate(bow,gold,[[.015,.187],[.194,.296],[.209,.53],[.095,.426],[-.048,.203]].map(([x,y])=>[x,y*s]),-.059,.118);
      for(const k of [-1,1])jewel(bow,fire,.137,s*.362,k*.061,.04,.082,.022);
      box(bow,gold,0,.151*s,0,.117,.051,.124);
      jewel(bow,gold,-.22,1.055*s,0,.071,.099,.061);
    }
    for(const s of [-1,1])box(bow,ivory,-.235,s*.5265,0,.009,1.053,.009).name=s>0?'upperString':'lowerString';
  }
  return root;
}





