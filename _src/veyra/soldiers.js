/* VEYRA field kit. Indexed, articulated bodies share geometry and one
   skeleton for their close view, distant view, and pulse reveal. */
function makeSoldier(scene,variant=0){
  const T=THREE,V=T.Vector3,Q=T.Quaternion,TAU=Math.PI*2,holo=variant===3,ally=variant===4,
    cache=makeSoldier._cache||(makeSoldier._cache={geo:[],far:[]}),sat=x=>Math.max(0,Math.min(1,x));
  const style=holo?0:ally?(cache.squad=(cache.squad??-1)+1)%3:variant,
    muzzleZ=[.747,.856,.677][style],slot=ally?4+style:style;
  function build(v,far=false){
    const pos=[],idx=[],colors=[],surface=[],sk=[],wt=[],local=new V(),rot=new Q(),offset=new V(),tint=new T.Color();
    const ink=0x11151a,rubber=0x202428,dark=0x293034,steel=0x42494c,edge=0x7c8585,
      fabric=ally?[0x425864,0x7a8787,0x33404a][style]:[0x54604f,0x8b7c61,0x404349][v],
      vest=ally?[0x24323a,0x42555c,0x15232c][style]:[0x353c31,0x514738,0x252a30][v],
      web=[0x454e4e,0x514f43,0x4b505b,0,0x3e565b][v],stripe=[0xff4c1a,0xff651b,0xfb3519,0,0x13eaff][v],
      trim=[0x747a72,0x9c8d72,0x89919a,0,0x819ca3][v],oxide=style===1?0x705e49:style===2?0x252b2c:0x444d47;
    const glass=ally?0x184c57:style===1?0x684225:0x293740,
      skinTone=[0xb2724f,0x955b3e,0xc78663][style],skinShadow=[0x7c452e,0x60382b,0x995638][style];
    let bone=0,varSeed=415+style*110,cloth=0,gloss=0,signal=0;
    // Surface weights are baked in the indexed mesh. One draw for cloth, painted
    // metal, optics, team tape and exposed skin, with no dependent textures.
    function swatch(c){
      tint.setHex(c);
      cloth=c===fabric?1:c===web?.46:c===vest?.32:0;
      gloss=c===glass?1:c===edge?.64:c===steel?.48:c===ink||c===rubber?.12:.04;
      signal=c===stripe?1:0;
    }
    function random(){varSeed=varSeed*16807%2147483647;return varSeed/2147483647}
    function pivot(x,y,z,rx,ry,rz){
      offset.set(x,y,z);
      if(rx&&rx.isQuaternion)rot.copy(rx);
      else if(rx||ry||rz)rot.setFromEuler(new T.Euler(rx||0,ry||0,rz||0,'YXZ'));
      else rot.identity();
    }
    function add(x,y,z,shade){
      local.set(x,y,z).applyQuaternion(rot).add(offset);
      pos.push(local.x,local.y,local.z);colors.push(tint.r*shade,tint.g*shade,tint.b*shade);
      surface.push(Math.round(255*cloth),Math.round(255*gloss),signal*255);sk.push(bone,0,0,0);wt.push(1,0,0,0);
    }
    function skin(c,rings,n=10,p=1,grain=0){
      if(far){
        n=n>=12?6:5;
        if(rings.length>4)rings=rings.filter((_,i)=>i===0||i===rings.length-1||i%2===1);
      }
      swatch(c);
      const k0=pos.length/3;
      const wrinkles=!far&&c===fabric&&rings.length>=6;
      for(let i=0;i<rings.length;i++){
        const [y,w,d,z=0,ao=1,x=0]=rings[i],k=pos.length/3;
        for(let j=0;j<n;j++){
          const a=TAU*(j+.5)/n,u=Math.sin(a),v=Math.cos(a),
            dx=Math.sign(u)*Math.pow(Math.abs(u),p)*w*.5,dz=Math.sign(v)*Math.pow(Math.abs(v),p)*d*.5;
          if(wrinkles&&i>0&&i+1<rings.length){
            const crease=Math.sin(a*2+1.37*bone+17*y)*Math.cos(57*y+a),tuck=.95+.094*crease;
            add(dx*tuck+x,y+.007*Math.sin(a+4*bone+44*y),dz*tuck+z,ao*(.91+.22*crease+grain*(random()-.5)));
          }else add(dx+x,y,dz+z,ao*(1+grain*(random()-.5)));
          if(i){const a=k+j,b=k+(j+1)%n;idx.push(a-n,b-n,a,a,b-n,b)}
        }
      }
      const end=pos.length/3-n;
      for(let j=1;j<n-1;j++)idx.push(k0,k0+j+1,k0+j,end,end+j,end+j+1);
    }
    function loft(c,x,y,z,rings,n,p,g){pivot(x,y,z);skin(c,rings,n,p,g)}
    function pill(c,x,y,z,w,h,d,rx,ry,rz,n=8){
      pivot(x,y,z,rx,ry,rz);
      skin(c,[[-h*.5,w*.33,d*.33,0,.57],[-h*.29,w*.87,d*.87,0,.86],[0,w,d],[h*.31,w*.84,d*.84],[h*.5,w*.31,d*.31]],n);
    }
    function box(c,x,y,z,w,h,d,rx,ry,rz){
      if(far&&c!==stripe&&Math.max(w*h,h*d,w*d)<.005&&Math.max(w,h,d)<.155)return;
      pivot(x,y,z,rx,ry,rz);swatch(c);
      let k=pos.length/3;
      for(let j=0;j<6;j++){
        const axis=j%3,val=j<3?1:-1;
        for(let i=0;i<4;i++){
          const u=i===1||i===2?val:-val,t=i<2?-1:1;
          add((axis===0?val:axis===1?t:u)*w*.5,(axis===0?u:axis===1?val:t)*h*.5,(axis===0?t:axis===1?u:val)*d*.5,j===4?.55:j===1?1.18:.97);
        }
        idx.push(k,k+1,k+2,k,k+2,k+3);k+=4;
      }
    }
    function soft(c,x,y,z,w,h,d,rx,ry,rz){
      if(far)return box(c,x,y,z,w,h,d,rx,ry,rz);
      pivot(x,y,z,rx,ry,rz);
      const r=Math.min(.014,h*.16,d*.23,w*.23);
      skin(c,[[-h/2,w-r,d-r,0,.58],[-h/2+r,w,d],[h/2-r,w,d],[h/2,w-r,d-r,0,1.16]],8,.23,.09);
    }
    function rod(c,x1,y1,z1,x2,y2,z2,w,d=w){
      const v=new V(x2-x1,y2-y1,z2-z1),h=v.length();
      box(c,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,w,h,d,new Q().setFromUnitVectors(new V(0,1,0),v.normalize()));
    }
    // Turned hardware, local +Z axis.
    function tube(c,x,y,z,r,len,n=8){
      pivot(x,y,z,Math.PI/2);skin(c,[[-len/2,1.86*r,1.86*r,0,.74],[len/2,2*r,2*r]],n);
    }
    // Pelvis, belt, pouches and webbing
    bone=0;
    loft(fabric,0,0,0,[[-.113,.19,.165],[-.08,.303,.20],[-.002,.353,.25],[.086,.313,.225]],12,.76,.35);
    loft(ink,0,.065,0,[[-.035,.388,.268],[.033,.38,.264]],12,.62);
    soft(steel,0,.069,.132,.105,.058,.023);box(rubber,0,.066,.147,.067,.023,.006);
    for(const a of [-1,1]){
      soft(vest,a*.16,.053,-.011,.084,.123,.14);
      box(web,a*.20,.073,-.02,.017,.049,.122);
      soft(vest,a*.09,.04,-.131,.16,.121,.083);
      box(web,a*.09,.051,-.169,.032,.117,.016);
      if(!far){
        box(steel,.118*a,.069,.105,.024,.071,.019,0,a*.4);
        box(trim,.119*a,.051,.116,.015,.006,.004);
      }
    }
    // Combat shirt with folded collar, carrier and hydration pack
    bone=1;
    loft(fabric,0,0,0,[[-.127,.302,.205,0,.7],[-.076,.352,.244],[-.012,.336,.213],[.022,.352,.242],[.13,.367,.23],[.265,.419,.241],[.32,.46,.23],[.355,.451,.207],[.403,.274,.174],[.424,.162,.151]],12,.88,.35);
    loft(rubber,0,0,0,[[.372,.206,.174],[.391,.242,.20],[.412,.199,.169],[.43,.205,.171],[.499,.158,.157,.03]],12,.94,.2);
    loft(vest,0,0,0,[[.018,.354,.24],[.068,.378,.261],[.22,.431,.284],[.306,.395,.265],[.343,.288,.24]],12,.57,.16);
    soft(dark,0,.18,-.153,.297,.34,.117);
    soft(web,0,.169,-.219,.265,.306,.069);
    if(style===1){
      // Rolled weather shell and tie-downs across the scout's pack
      pivot(0,.315,-.208,0,0,Math.PI/2);
      skin(fabric,[[-.197,.09,.086],[-.18,.113,.111],[-.07,.104,.105],[.025,.122,.119],[.127,.102,.09],[.191,.109,.11]],8,.9,.19);
      for(const a of [-1,1])soft(rubber,.116*a,.315,-.208,.031,.124,.121);
    }else if(style===2){
      soft(ink,.19,.16,-.137,.072,.19,.092);
      for(const a of [-1,1])box(steel,.19,.154+.045*a,-.137,.076,.013,.095);
      box(web,.19,.269,-.148,.043,.034,.052);
    }
    soft(vest,0,.135,-.25,.225,.187,.065);
    for(let i=0;i<3;i++)box(web,0,.087+i*.042,-.283,.205,.015,.009);
    box(stripe,0,.259,-.254,.145,.035,.012);
    for(const a of [-1,1]){
      soft(vest,a*.134,.348,.034,.076,.089,.242,-.19,0,-a*.18);
      soft(web,a*.139,.32,.115,.069,.151,.058,.08,0,-a*.205);
      box(dark,a*.14,.324,.147,.074,.05,.015,0,0,-a*.17);
      box(edge,a*.14,.325,.156,.047,.016,.004,0,0,-a*.17);
      soft(web,a*.185,.111,-.026,.077,.172,.149);
      for(let j=0;j<2;j++)box(vest,a*.219,.084+j*.059,-.018,.015,.033,.145);
      box(ink,a*.151,.2,-.225,.026,.263,.053);box(web,a*.165,.238,-.225,.017,.019,.035);
      if(!far){
        for(let j=0;j<3;j++)box(ink,.061*a,.086+.042*j,-.289,.014,.028,.008);
        rod(web,a*.133,.295,-.199,a*.096,.341,-.089,.036,.021);
        rod(vest,a*.068,.366,.139,a*.039,.318,.151,.011,.012);
      }
    }
    soft(vest,0,.19,.129,.32,.25,.063);
    for(let i=0;i<4;i++)box(web,0,.149+i*.036,.16,.30,.016,.012);
    box(ink,.007,.285,.166,.174,.067,.011);
    box(stripe,.008,.285,.173,.152,.044,.009);
    for(let i=-1;i<=1;i++)box(ink,.016+i*.032,.285,.18,.012,.045,.006,0,0,-.4);
    for(let i=-1;i<=1;i++){
      const x=i*.093;
      soft(ink,x,.131,.183,.08,.166,.048,0,i*.05);
      soft(web,x,.096,.199,.089,.154,.066,0,i*.05);
      box(vest,x,.148,.228,.079,.035,.012);box(vest,x,.098,.232,.023,.117,.01);
      box(steel,x,.049,.239,.021,.014,.006);
      if(!far){
        box(trim,x,.155,.236,.054,.004,.005);
        rod(ink,x-.027,.181,.198,x-.021,.207,.196,.006,.009);
      }
    }
    rod(ink,.146,.29,-.198,.173,.613,-.23,.009);
    soft(dark,.164,.258,.144,.067,.105,.05,-.18,0,-.19);
    for(let j=0;j<3;j++)box(edge,.164,.256+j*.014,.172,.04,.004,.004);
    if(!far){
      rod(rubber,.18,.289,.145,.201,.345,.10,.01);rod(rubber,.201,.345,.10,.083,.393,-.021,.01);
      box(stripe,.168,.231,.171,.012,.009,.005);
    }
    // Wrapped gaiter, chin, soft-tissue profile and separate visor glass
    bone=2;
    const uncovered=style===0,scout=style===1;
    const profile=[[-.115,.085,.085,.051,.65],[-.098,.129,.144,.027,.81],[-.061,.154,.189,.013,.8],[-.026,.171,.199,.006,.89],[.001,.177,.19,.003,.72],[.034,.181,.199,.002,.86],[.079,.167,.187,-.006,.68],[.109,.13,.134,-.012,.76]];
    loft(uncovered?skinTone:ink,0,0,0,profile,far?8:14,.84,.08);
    if(uncovered){
      // The beard wraps the jawline, leaving the cheeks, mouth and nose exposed.
      loft(0x39291e,0,0,0,[[-.122,.078,.094,.047,.49],[-.106,.124,.137,.036,.76],[-.083,.151,.166,.025,.9],[-.063,.161,.166,.019],[.013,.167,.15,.002]],12,.84,.36);
      if(!far){
        loft(skinTone,0,0,0,[[-.052,.031,.016,.109,.52],[-.044,.039,.042,.112,.97],[-.036,.029,.042,.116],[.001,.019,.032,.098],[.02,.024,.02,.094]],8,.8);
        pill(0x633729,0,-.078,.107,.058,.014,.015);
        for(const a of [-1,1]){
          pill(skinShadow,a*.015,-.045,.12,.017,.011,.014);
          pill(0x483326,a*.015,-.064,.11,.041,.016,.012,0,.15*a,-.26*a);
          pill(0x271d19,a*.012,-.047,.126,.008,.005,.009);
          pill(skinTone,a*.042,-.032,.091,.048,.042,.028,0,a*.41);
        }
      }
    }else{
      loft(scout?fabric:web,0,0,0,[[-.128,.149,.137,.025,.76],[-.111,.173,.171,.019],[-.098,.171,.164,.023,.68],[-.083,.185,.192,.021],[-.065,.17,.184,.023,.7],[-.041,.173,.216,.021],[-.019,.182,.211,.021],[.001,.132,.171,.032]],12,.86,.2);
      if(!scout){
        soft(dark,0,-.058,.111,.108,.084,.045,-.25);
        for(let i=-1;i<=1;i++)box(ink,i*.024,-.058,.135,.009,.029,.007,-.21,0,i*.17);
      }
    }
    // Patrol helmet, scout cap or assault helmet with folded low-light module.
    if(scout){
      loft(fabric,0,0,0,[[.034,.214,.252,-.012,.58],[.056,.219,.253,-.009],[.109,.196,.209,-.013],[.135,.136,.155,-.017],[.145,.067,.082,-.02]],12,.96,.1);
      soft(vest,0,.043,.119,.169,.019,.118,.094);
      soft(rubber,0,.082,.102,.074,.038,.012,-.29);
      box(stripe,0,.084,.11,.032,.007,.006,-.29);
    }else{
      loft(style===2?dark:vest,0,0,0,[[.003,.224,.24,-.025,.65],[.049,.239,.273,-.019],[.088,.234,.267,-.021],[.122,.201,.223,-.019],[.149,.143,.153,-.02],[.156,.076,.096,-.021]],12,.92,.18);
      loft(web,0,0,0,[[.043,.244,.284,-.018],[.066,.243,.283,-.018]],12,.92);
      soft(dark,0,.052,.094,.201,.028,.091,.04);
      soft(web,0,.094,.108,.065,.082,.023,-.28);
      box(ink,0,.091,.12,.042,.044,.017,-.28);box(edge,0,.088,.13,.029,.01,.004,-.28);
      if(style===2){
        soft(ink,0,.126,.131,.077,.041,.059,-.23);
        for(const a of [-1,1]){
          tube(steel,.035*a,.151,.11,.025,.084);
          tube(rubber,.035*a,.151,.15,.026,.022);
          tube(glass,.035*a,.151,.162,.019,.004);
        }
      }
    }
    for(let a of [-1,1]){
      const depth=uncovered?.098:.108;
      soft(ink,a*.046,.005,depth,.105,.062,.038,-.065,a*.33);
      soft(glass,a*.046,.005,depth+.015,.093,.047,.021,-.085,a*.33);
      if(!far){
        box(ally?0x679faa:scout?0xb58153:0x697e8c,a*.046,.013,depth+.026,.074,.008,.003,-.11,a*.33);
        box(ally?0xd9f5f2:0xffcd91,a*.038,.017,depth+.027,.029,.003,.003,-.11,a*.33,-.03*a);
      }
      soft(dark,a*.11,-.018,-.015,.051,.122,.099,.083);
      soft(web,a*.133,-.014,-.015,.027,.085,.063);
      box(stripe,a*.146,-.012,-.014,.006,.048,.035);
      if(scout)continue;
      box(steel,a*.115,.067,-.017,.025,.029,.133,.08);
      rod(rubber,.137*a,-.068,-.021,.059*a,-.10,.083,.017);
      if(!far){
        rod(steel,.106*a,.089,.001,.066*a,.136,.016,.014,.045);
        rod(web,.055*a,.145,.017,.038*a,.151,-.072,.024,.011);
        for(let j=-1;j<=1;j++)box(ink,.128*a,.067,-.021+.027*j,.007,.014,.018);
        box(trim,.09*a,.081,.066,.019,.013,.021,0,a*.8);
      }
    }
    rod(ink,.126,-.036,.013,.081,-.079,.132,.009);pill(steel,.073,-.079,.135,.047,.022,.023);


    for(let i=0;i<2;i++){
      const a=i?1:-1;
      bone=3+i*2;
      loft(fabric,0,0,0,[[-.334,.11,.102],[-.298,.14,.124],[-.274,.129,.124],[-.25,.146,.138],[-.209,.137,.137],[-.139,.148,.159],[-.026,.164,.168],[.038,.14,.141],[.068,.083,.077]],10,.9,.4);
      loft(stripe,0,0,0,[[-.159,.157,.162],[-.115,.162,.175]],10,.89);
      soft(web,a*.072,-.075,0,.045,.152,.136,.04,0,-a*.105);
      soft(ink,a*.095,-.075,0,.023,.101,.089);
      for(let j=0;j<2;j++)box(stripe,a*.107,-.092+j*.032,0,.007,.018,.067,-.22);
      bone++;
      loft(fabric,0,0,0,[[-.31,.085,.086],[-.256,.091,.096],[-.242,.105,.104],[-.205,.101,.107],[-.173,.12,.127],[-.141,.117,.111],[-.076,.137,.142],[.01,.126,.132],[.046,.076,.071]],10,.95,.37);
      soft(vest,a*.041,-.01,-.029,.063,.12,.079);
      loft(rubber,0,0,0,[[-.312,.094,.095],[-.263,.106,.11]],10);
      box(a>0?stripe:steel,a*.047,-.285,0,.013,.023,.047);
      if(!far){
        soft(web,a*.054,-.133,-.004,.031,.125,.071);
        for(let j=0;j<3;j++)box(steel,a*.069,-.162+j*.029,-.008,.009,.011,.049);
      }
      bone=7+i*3;
      loft(fabric,0,0,0,[[-.449,.112,.115],[-.39,.143,.141],[-.374,.159,.17],[-.348,.147,.146],[-.334,.164,.181],[-.304,.158,.156],[-.217,.169,.177],[-.103,.184,.207],[0,.184,.197],[.047,.142,.142]],10,.9,.45);
      soft(web,a*.076,-.189,0,.071,.168,.156,-.09);
      soft(fabric,a*.099,-.152,.001,.045,.064,.156,-.09);
      loft(vest,0,0,0,[[-.292,.176,.186],[-.252,.182,.19]],10);
      if(i===0){soft(ink,-.117,-.193,0,.056,.197,.099,-.1);soft(steel,-.116,-.079,-.036,.045,.09,.096,-.31)}
      bone++;
      loft(fabric,0,0,0,[[-.374,.117,.132],[-.336,.14,.149],[-.311,.115,.127],[-.29,.149,.15],[-.242,.132,.155],[-.167,.147,.177,-.012],[-.082,.141,.149],[-.037,.154,.156],[.008,.149,.16],[.055,.121,.129]],10,.91,.45);
      loft(vest,0,0,0,[[-.127,.15,.174],[-.094,.155,.173]],10);
      soft(rubber,0,-.008,.072,.142,.177,.057,.08);
      soft(web,0,-.007,.098,.116,.132,.029,.08);
      for(let j=0;j<2;j++)box(dark,0,-.03+j*.037,.113,.082,.009,.008);
      bone++;
      loft(dark,0,0,0,[[-.077,.14,.287,.049],[-.039,.141,.291,.05],[-.012,.134,.251,.036],[.037,.13,.15],[.095,.143,.147],[.112,.13,.14]],10,.68,.22);
      soft(ink,0,-.082,.052,.151,.043,.292);
      soft(rubber,0,-.039,.138,.14,.067,.11);
      if(!far){
        for(let j=0;j<4;j++){
          rod(web,-.037,j*.021,.098-j*.009,.037,j*.021+.016,.091-j*.009,.009,.013);
          rod(steel,.037,j*.021,.096-j*.009,-.037,j*.021+.016,.090-j*.009,.009,.013);
        }
        for(let j=0;j<5;j++)box(rubber,0,-.10,-.059+.055*j,.113,.012,.032);
        box(web,.061*a,.054,-.012,.009,.021,.103);
      }
    }
    // Precision carbine, optic, buttstock, locking lugs, heat shield, gloves
    bone=13;
    soft(ink,0,0,.101,.057,.081,.18);
    soft(rubber,0,-.017,.018,.072,.125,.046);
    soft(oxide,0,0,.24,.075,.104,.214);
    box(ink,0,.018,.383,.066,.058,style===2?.302:.384);
    soft(oxide,0,0,style===2?.417:.45,.079,.087,style===2?.178:.246);
    bone=15;
    soft(ink,0,-.083,.331,.046,.142,.075,-.21);
    box(steel,0,-.156,.346,.052,.021,.086,-.21);
    if(!far)for(const a of [-1,1])for(let j=0;j<3;j++)box(steel,a*.023,-.101,.325+j*.019,.005,.073,.007,-.21);
    bone=13;
    box(rubber,0,-.073,.214,.043,.106,.052,.21);
    for(let a of [-1,1]){
      box(ink,a*.038,.024,.217,.009,.014,.142);box(ink,a*.039,.021,.434,.009,.023,style===2?.141:.19);
      if(!far)for(let i=0;i<(style===2?4:6);i++){
        box(steel,a*.043,.021,.367+i*.032,.01,.018,.014);
        box(ink,a*.039,-.011,.369+i*.032,.007,.009,.021);
      }
    }
    box(steel,0,.053,.29,.044,.017,.266);
    if(style===1){
      tube(ink,0,.098,.249,.029,.235);
      tube(oxide,0,.098,.334,.041,.092);
      tube(glass,0,.098,.381,.032,.004);
      if(!far){
        for(const z of [.183,.262])soft(steel,0,.085,z,.062,.081,.02);
        tube(dark,0,.098,.119,.034,.056);
        box(steel,0,.136,.241,.045,.039,.044);
        tube(rubber,0,.098,.371,.043,.016);
      }
    }else{
      soft(ink,0,.078,.225,.055,.062,.085);
      soft(glass,0,.081,.268,.039,.041,.009);
      box(ink,0,.065,style===2?.47:.554,.021,.04,.023);
    }
    if(far)rod(ink,0,.008,.474,0,.008,muzzleZ,style===2?.055:.039);
    else{
      tube(ink,0,.008,(muzzleZ+.49)*.5,.016,muzzleZ-.49);
      const len=style===2?.149:.071;
      tube(steel,0,.008,muzzleZ-len*.5,style===2?.028:.022,len);
      tube(ink,0,.008,muzzleZ+.001,.013,.004);
      for(let j=0;j<3;j++)tube(rubber,0,.008,muzzleZ-.014-j*.019,style===2?.03:.024,.007);
      for(let j=0;j<(style===2?7:10);j++)box(dark,0,.058,.303+j*.026,.041,.009,.018);
      for(let a of [-1,1]){
        box(steel,a*.037,-.011,.315,.009,.027,.013);
        box(ink,a*.036,-.021,.264,.01,.008,.045,-.17);
      }
      // Trigger guard, stock rails, light and lens hood
      box(rubber,0,-.072,.268,.019,.01,.085);box(rubber,0,-.05,.294,.022,.049,.011);
      tube(ink,-.052,.007,.474,.019,.122);
      tube(edge,-.052,.007,.536,.014,.004);
    }
    soft(rubber,-.013,-.058,.217,.096,.103,.094,.135);
    bone=14;soft(rubber,.012,-.041,.447,.115,.096,.12,-.12);
    if(!far)for(let j=0;j<4;j++){
      bone=13;soft(dark,.022,-.029-j*.019,.243,.061,.018,.051,.12);
      bone=14;soft(dark,-.028,-.031,.407+j*.025,.066,.073,.024,.09);
    }
    if(!far)pill(web,.048,-.012,.45,.032,.052,.096,-.21);
    const geo=new T.BufferGeometry();
    geo.setAttribute('kit',new T.Uint8BufferAttribute(surface,3,true));
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(sk,4));
    geo.setAttribute('skinWeight',new T.Float32BufferAttribute(wt,4));
    geo.setIndex(idx);geo.computeVertexNormals();return geo;
  }
  function gradient(fire){
    const cv=document.createElement('canvas');cv.width=cv.height=128;
    const c=cv.getContext('2d'),g=c.createRadialGradient(64,64,1,64,64,64);
    if(fire){
      g.addColorStop(0,'#fff');g.addColorStop(.09,'#fffbd7');g.addColorStop(.20,'#ffb646df');
      g.addColorStop(.42,'#ff670866');g.addColorStop(1,'#ff430000');
    }else{
      g.addColorStop(0,'#080912e0');g.addColorStop(.31,'#070914bb');g.addColorStop(.65,'#0a0d1542');g.addColorStop(1,'#07091600');
    }
    c.fillStyle=g;c.fillRect(0,0,128,128);
    if(fire){
      c.translate(64,64);c.fillStyle='#fff9d8dc';
      for(let j=0;j<7;j++){
        c.rotate(TAU/7);c.beginPath();c.moveTo(-7,0);c.lineTo(1,27+Math.cos(j*8)*17);c.lineTo(6,0);c.fill();
      }
    }
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;return map;
  }
  function camouflage(){
    const cv=document.createElement('canvas');cv.width=cv.height=256;
    const c=cv.getContext('2d');let k=977;
    function r(){k=k*16807%2147483647;return k/2147483647}
    c.fillStyle='#858585';c.fillRect(0,0,256,256);
    for(let n=0;n<390;n++){
      const l=[50,86,176,224][Math.floor(r()*4)];
      c.fillStyle='rgba('+l+','+l+','+l+',.72)';
      let x=r()*256,y=r()*256,h=r()*.9+.1;
      c.beginPath();
      for(let j=0;j<8;j++){
        x=(x+(r()-.5)*18*h+256)%256;y=(y+(r()-.5)*12*h+256)%256;
        const a=r()*7*h+1;
        c.moveTo(x+a,y);c.arc(x,y,a,0,TAU);
      }
      c.fill();
    }
    const m=new T.CanvasTexture(cv);m.wrapS=m.wrapT=T.RepeatWrapping;return m;
  }
  if(!cache.flash){
    cache.camo=camouflage();
    cache.flash=gradient(true);cache.shadow=new T.MeshBasicMaterial({map:gradient(false),transparent:true,depthWrite:false,opacity:.83});

    cache.scan=new T.MeshBasicMaterial({color:0xff4727,depthFunc:T.GreaterDepth,transparent:true,opacity:.57,depthWrite:false,fog:false,toneMapped:false});
    cache.scan.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
        'diffuseColor.a *= .7+.3*step(0.,sin(gl_FragCoord.y*1.65));\n#include <opaque_fragment>');
    };
  }
  // A joint contact layer keeps each planted sole grounded while the main
  // shadow follows the centre of mass. All three quads share one draw.
  const soleBuffer=new T.BufferGeometry(),soleVertices=new T.BufferAttribute(new Float32Array(36),3).setUsage(T.DynamicDrawUsage);
  soleBuffer.setAttribute('position',soleVertices);
  soleBuffer.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1,0,0,1,0,1,1,0,1],2));
  soleBuffer.setIndex([0,1,2,0,2,3,4,5,6,4,6,7,8,9,10,8,10,11]);
  soleBuffer.boundingSphere=new T.Sphere(new V(),2.7);
  function contactPatch(index,x,z,rx,rz,yaw){
    const dx=rx*Math.cos(yaw),dz=-rx*Math.sin(yaw),tx=rz*Math.sin(yaw),tz=rz*Math.cos(yaw);
    soleVertices.setXYZ(index,x-dx+tx,0,z-dz+tz);
    soleVertices.setXYZ(index+1,x+dx+tx,0,z+dz+tz);
    soleVertices.setXYZ(index+2,x+dx-tx,0,z+dz-tz);
    soleVertices.setXYZ(index+3,x-dx-tx,0,z-dz-tz);
  }
  const v=holo?0:variant,geo=cache.geo[slot]||(cache.geo[slot]=build(v)),
    mat=new T.MeshPhongMaterial({vertexColors:true,specular:0x191b1e,shininess:18,transparent:holo,opacity:holo?.72:1}),
    mesh=new T.SkinnedMesh(geo,mat),root=new T.Group(),b=Array.from({length:16},()=>new T.Bone()),rig=new T.Bone(),
    shadow=new T.Mesh(soleBuffer,cache.shadow),scan=holo||ally?null:new T.SkinnedMesh(geo,cache.scan),
    muzzle=new T.Object3D(),flame=new T.Sprite(new T.SpriteMaterial({map:cache.flash,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})),
    clock={value:0};
  mat.onBeforeCompile=s=>{
    s.vertexShader='attribute vec3 kit; varying vec3 kitSurface; varying vec3 kitCoord;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n kitCoord=position; kitSurface=kit;');
    s.uniforms.cloth={value:cache.camo};
    s.fragmentShader='varying vec3 kitSurface; varying vec3 kitCoord; uniform float kitClock; uniform sampler2D cloth;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 weave=vec2(kitCoord.x-.66*kitCoord.z, kitCoord.y+.36*kitCoord.z);
        float terrain=texture2D(cloth,weave*1.67).r;
        float fade=1.-smoothstep(2.,9.,length(vViewPosition));
        float fiber=texture2D(cloth,weave*9.4).r;
        vec3 pigment=mix(vec3(.52,.59,.56),vec3(1.58,1.44,1.19),terrain);
        diffuseColor.rgb*=mix(vec3(1.),pigment,kitSurface.r);
        diffuseColor.rgb*=1.+fade*(fiber-.51)*(.11+.49*kitSurface.r);
        totalEmissiveRadiance+=kitSurface.b*diffuseColor.rgb*.43;
      `)
      .replace('#include <lights_phong_fragment>',`#include <lights_phong_fragment>
        float lacquer=kitSurface.g;
        material.specularColor=vec3(.006+.23*lacquer*lacquer);
        material.specularShininess=12.+lacquer*68.;
        float rimLight=1.-abs(dot(normal,normalize(vViewPosition)));
        totalEmissiveRadiance+=vec3(.19,.26,.32)*rimLight*rimLight*(.075+.75*lacquer*lacquer);
        totalEmissiveRadiance+=vec3(.048,.077,.087)*smoothstep(.8,.98,lacquer)*smoothstep(-.12,.32,normal.y);
       `);
    if(holo){
      s.uniforms.kitClock=clock;
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        float rim=1.-abs(dot(normal,normalize(vViewPosition)));
        float raster=.5+.5*sin(gl_FragCoord.y*1.8-kitClock*12.);
        outgoingLight=vec3(.05,.90,1.30)*(.22+.85*rim+.18*raster+length(outgoingLight)*.65);
        diffuseColor.a=.40+rim*.46+.13*raster;
        #include <opaque_fragment>`);
    }
  };
  mat.customProgramCacheKey=()=>holo?'kitHolo':'kitSoldier';
  const lod=new T.LOD(),farMesh=new T.SkinnedMesh(cache.far[slot]||(cache.far[slot]=build(v,true)),mat);
  root.add(lod,shadow,rig);rig.add(...b);
  mesh.bind(new T.Skeleton(b));mesh.receiveShadow=!holo;
  mesh.boundingSphere=new T.Sphere(new V(0,.74,0),2.17);
  farMesh.bind(mesh.skeleton,new T.Matrix4());farMesh.boundingSphere=mesh.boundingSphere;
  farMesh.receiveShadow=mesh.receiveShadow;farMesh.visible=false;
  lod.addLevel(mesh,0);lod.addLevel(farMesh,15,.14);
  lod.update=function(camera){
    this.levels[1].distance=9.1*Math.abs(camera.projectionMatrix.elements[5])/camera.zoom;
    T.LOD.prototype.update.call(this,camera);
    if(scan&&scan.visible)scan.geometry=farMesh.visible?farMesh.geometry:geo;
  };
  if(scan){
    scan.bind(mesh.skeleton,new T.Matrix4());scan.boundingSphere=mesh.boundingSphere;
    scan.renderOrder=6;scan.visible=false;root.add(scan);
  }
  shadow.position.y=.013;shadow.visible=!holo;
  b[13].add(muzzle);muzzle.position.set(0,.008,muzzleZ);muzzle.add(flame);flame.position.z=.065;flame.visible=false;
  scene.add(root);
  const axisX=new V(),axisY=new V(),axisZ=new V(),delta=new V(),joint=new V(),pole=new V(),basis=new T.Matrix4(),start=new V(),end=new V();
  function segment(bone,a,to,len){
    axisY.subVectors(a,to);const dist=Math.max(.001,axisY.length());
    axisY.multiplyScalar(1/dist);
    axisZ.set(1,0,0).cross(axisY).normalize();axisX.crossVectors(axisY,axisZ);
    bone.position.copy(a);bone.quaternion.setFromRotationMatrix(basis.makeBasis(axisX,axisY,axisZ));
    bone.scale.y=dist/len;
  }
  function solve(index,u,l){
    delta.subVectors(end,start);const r=Math.max(.001,delta.length());
    delta.multiplyScalar(1/r);
    const along=(r*r+u*u-l*l)/(2*r),bend=Math.sqrt(Math.max(.00009,u*u-along*along));
    pole.addScaledVector(delta,-pole.dot(delta)).normalize();
    joint.copy(start).addScaledVector(delta,along).addScaledVector(pole,bend);
    segment(b[index],start,joint,u);segment(b[index+1],joint,end,l);
  }
  function ramp(t,a,b){const v=sat((t-a)/(b-a));return v*v*(3-2*v)}
  let phase=Math.random(),aim=0,turn=0,lastYaw=0,shotAge=10,lastFire=0,drift=0,vx=0,vz=0,seed=phase*TAU,braced=0,hitSide=Math.sin(seed),lastHit=0,hitAge=10;
  const sole=new V(),rotY=new V(0,1,0),rotZ=new V(0,0,1),palmQ=new Q(),magOffset=new V(),magCenter=new V();
  function update(dt,s){
    const t=s.time||0,f=sat(s.death||0),d=ramp(f,0,.83),alive=1-d,
      hit=sat(s.hit||0)*alive,fire=sat(s.fire||0)*alive,c=sat(s.crouch||0)*alive,
      pitch=Math.min(.88,Math.max(-.82,s.pitch||0))*alive,eff=1-Math.exp(-17*dt);
    const yaw=root.rotation.y;
    if(!dt){lastYaw=yaw;aim=turn=drift=lastHit=lastFire=vx=vz=braced=0;shotAge=hitAge=10}
    // The head acquires the target before the weight shifts into the stock.
    const deltaYaw=yaw-lastYaw;
    lastYaw=yaw;
    turn+=(Math.max(-1,Math.min(1,Math.atan2(Math.sin(deltaYaw),Math.cos(deltaYaw))/(7*dt+.00001)))-turn)*eff;
    if(fire>lastFire+.12)shotAge=0;
    lastFire=fire;shotAge+=dt;
    const kick=alive*Math.exp(-shotAge*15)*Math.sin(shotAge*39)*(style===2?.74:style===1?1.14:1);
    if(hit>lastHit+.07){hitSide=Math.cos(18*t+seed)<0?-1:1;hitAge=0}
    lastHit=hit;hitAge+=dt;
    const shudder=(Math.exp(-hitAge*11)*Math.sin(hitAge*26)+hit*.41)*alive;
    const re=sat(s.reload||0),rePose=ramp(re,0,.18)*(1-ramp(re,.79,1))*alive,
      reach=ramp(re,.08,.25)*(1-ramp(re,.72,.91))*alive,
      remove=ramp(re,.24,.42)*(1-ramp(re,.53,.71))*alive,
      catchBolt=ramp(re,.72,.79)*(1-ramp(re,.79,.92))*alive;
    vx+=(-(s.strafe||0)-vx)*eff;vz+=((s.walk||0)-vz)*eff;
    braced=Math.max(fire,braced*Math.exp(-3.2*dt));
    aim+=(Number(s.focus||fire>.05||braced>.13)-aim)*(1-Math.exp(-dt*(s.focus?13:6)));
    const carved=aim*alive*(1-rePose),scanAngle=(1-aim)*Math.sin(t*1.37+seed)*.27*alive*(1-rePose);
    drift+=(Math.max(-1,Math.min(1,vx*.28))-drift)*(1-Math.exp(-7*dt));
    const speed=Math.hypot(vx,vz),weight=sat(speed/.91)*alive,run=sat((speed-1.6)/3.2)*alive,
      contact=.555-run*.167,
      // During stance, foot speed cancels travel so the sole stays planted.
      stride=(1.14+.91*run)*(1-.24*c)*(1-.32*Math.abs(drift)),
      amp=weight*stride*contact*.5;
    phase=(phase+dt*Math.min(3.3,speed/stride)*alive)%1;
    const cycle=phase*TAU,swing=Math.sin(cycle)*weight,push=Math.cos(2*cycle)*weight,
      breath=Math.sin(2.8*t+seed)*alive*(1-.5*weight),lean=.093+.041*carved+run*.157+c*.14-pitch*.38-fire*.041-kick*.04-shudder*.23+.075*rePose,
      hip=.947+.004*breath-.039*weight-push*(.026+.013*run)-c*.382-.046*run-.032*hit-.064*d,
      side=.027*swing+.063*shudder*hitSide+.029*drift*alive;
    // Collapse: the pelvis drops first, then torso, head and loose hand settle
    // separately. Impact bounce decays to the same pose at any frame rate.
    const tumble=Math.sin(Math.PI*f),roll=Math.sin(seed),
      rebound=Math.sin(Math.PI*sat((f-.78)/.16)),fallYaw=roll*.55,
      fold=Math.sin(Math.PI*sat(f/.78)),slack=ramp(f,.18,.94);
    rig.position.y=.269*d+.046*rebound+.046*fold;
    rig.rotation.set(-d*1.536+.046*rebound,fallYaw*d,.09*d*Math.cos(seed)+.22*tumble*roll,'YXZ');
    const pelvis=b[0],chest=b[1],head=b[2],gun=b[13],support=b[14],magazine=b[15];
    pelvis.position.set(side,hip-.149*fold,-.144*c-.107*fold);pelvis.rotation.set(.07*c,-.09-.142*swing-.25*drift*alive-.065*turn*alive,-.039*swing+.14*tumble);
    chest.position.set(side,hip+.149-.144*fold,-.14*c+.013-.084*fold);
    chest.rotation.set(lean+.217*fold-.174*d,-.28+.102*swing+.08*turn*alive+.16*shudder*hitSide+.16*d-.052*rePose,-.047*swing-.136*shudder*hitSide-.065*drift*alive-.046*turn*alive+.18*fold*roll,'YXZ');
    head.position.set(-.016-.043*carved,.546-.036*carved,.064+.022*carved-.107*d).applyQuaternion(chest.quaternion).add(chest.position);
    head.rotation.set(-pitch*.81+.11+run*.09-.21*shudder-.38*d+.26*rePose+.104*rebound-.067*kick,.019*swing+.72*d*roll+scanAngle+.23*turn*alive,.032+.128*carved+.048*swing+.36*d-.17*shudder*hitSide,'YXZ');
    const ready=alive*(1-aim)*(1-rePose),dip=.24+.105*run;
    gun.position.set(-.105+.022*carved,.365+.057*carved,.122).applyQuaternion(chest.quaternion).add(chest.position);
    gun.position.z-=fire*.032+kick*.042+.039*ready*run;
    gun.position.x-=.275*d-.035*rePose;gun.position.y-=.243*d+.123*rePose;gun.position.z-=.207*d+.045*rePose;
    gun.rotation.set(-pitch-.044*fire-.086*kick+.012*breath+.025*push+dip*ready-.29*shudder-.092*d-.184*rePose+.081*catchBolt,
      (.062-.049*carved)*swing+.052*shudder-1.58*d+.309*rePose+.064*turn*alive+.017*kick,
      -.19*run*ready+.12*shudder-1.36*d+.61*rePose+.05*kick,'YXZ');
    // Reload: hand leaves the fore-end, withdraws the magazine and reseats
    // it, then follows the charging handle before returning to the rail.
    const rock=remove*Math.sin((re-.47)*9),seat=Math.sin(Math.PI*ramp(re,.65,.78));
    magOffset.set(.068*remove+.017*rock,-.202*remove+.012*seat,-.12*remove+.011*rock).applyQuaternion(gun.quaternion);
    magazine.position.copy(gun.position).add(magOffset);
    magazine.quaternion.copy(gun.quaternion).multiply(palmQ.setFromAxisAngle(rotZ,.24*rock));
    magCenter.set(.033,-.127,.328).applyQuaternion(magazine.quaternion).add(magazine.position);
    for(let i=0;i<2;i++){
      const a=i===0?-1:1,h=(phase+i*.5)%1,swingTime=sat((h-contact)/(1-contact)),
        footPhase=h<contact?1-2*h/contact:-Math.cos(Math.PI*swingTime),
        step=amp*footPhase/Math.max(speed,.01),lift=Math.sin(Math.PI*swingTime)*weight,
        foot=b[9+3*i],offset=.134+.15*c+.13*d;
      const lateral=vx*step,slide=sat((-lateral*a-.035)*6);
      end.set(a*(.15+.027*c+.079*d)+lateral+a*slide*.089,.106+lift*(.119+run*.15),
        a*offset*(1-weight)+vz*step-.031-.136*d+a*slide*.165);
      end.z+=d*(-.115-end.z+a*.021)+.081*fold;
      end.x+=a*(.089*fold+.094*d*roll);
      end.y+=fold*(.066+.042*a);
      // Push off over the toe and recover heel-first.
      const toe=ramp(h,contact*.71,contact)*(1-ramp(swingTime,0,.48))*weight;
      end.y+=.027*toe;
      foot.position.copy(end);foot.rotation.set(lift*(.55-.79*swingTime)+.123*toe+.51*d,.13*a+.43*d*a+.18*drift*alive,-.31*a*d,'YXZ');
      if(!holo){
        sole.set(0,-.106,.056).applyQuaternion(foot.quaternion).add(end).applyQuaternion(rig.quaternion).add(rig.position);
        const strength=1-ramp(sole.y,.003,.23);
        contactPatch(i*4,sole.x,sole.z,.196*strength,.315*strength,foot.rotation.y+fallYaw*d);
      }
      start.set(a*.092,-.01,0).applyQuaternion(pelvis.quaternion).add(pelvis.position);
      pole.set(a*(.2+c*.22)+vx*.084*alive,-.04,1);solve(7+3*i,.423,.419);
      start.set(a*.225,.338,.009).applyQuaternion(chest.quaternion).add(chest.position);
      end.set(i?.036:-.03,i?-.063:-.069,i?.421:.201).applyQuaternion(gun.quaternion).add(gun.position);
      if(i){
        end.lerp(magCenter,reach);
        end.x+=.042*catchBolt;end.y+=.133*catchBolt;end.z-=(.154+.061*ramp(re,.75,.8))*catchBolt;
        end.x+=(.58+.124*roll-end.x)*slack;end.z+=(-.145-end.z)*slack;end.y+=(.928+.094*roll-end.y)*slack;
        support.quaternion.copy(magazine.quaternion);
        support.quaternion.multiply(palmQ.setFromAxisAngle(rotY,.48*reach-.91*slack));
        support.quaternion.multiply(palmQ.setFromAxisAngle(rotZ,.23*reach-.62*slack));
        support.position.set(-.036,.063,-.421).applyQuaternion(support.quaternion).add(end);
      }
      pole.set(a*(i?.42+.21*rePose:.73-.27*carved),-1,-.32-.14*c+.67*d);solve(3+2*i,.306,.302);
    }
    if(!holo){
      contactPatch(8,side-Math.sin(fallYaw*d)*.82*d,-Math.cos(fallYaw*d)*.82*d,.57+.11*weight+.16*d,.65+.74*d,fallYaw*d);
      soleVertices.needsUpdate=true;
    }
    clock.value=t;mat.emissive.setRGB(.31*hit*hit,.048*hit,.011*hit);
    if(scan)scan.visible=!!s.echo&&f<.65;
    flame.visible=fire>.4;
    if(flame.visible){
      const size=.25+fire*.47;
      flame.scale.set(size,size,1);flame.material.rotation=fire*2.79+seed;flame.material.opacity=fire;
    }
  }
  update(0,{});return {root,update,muzzle};
}
