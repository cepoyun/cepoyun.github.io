// Distance between two successive contacts of the SAME boot. Keep locomotion,
// first-person sway and audio on one clock, including diagonal movement.
function strideMeters(speed,strafeRatio=0,crouch=0){
 const v=Math.max(0,speed);
 const stride=v<2.4?.75+.56*v:v<4.2?2.094+.475*(v-2.4):
  v<6.25?2.949+.352*(v-4.2):3.67+.265*(v-6.25);
 return stride*(1-.19*Math.min(1,Math.abs(strafeRatio)))*(1-.22*Math.min(1,Math.max(0,crouch)))
}
/* STRIKEBOUND MOBILE operators. Indexed, articulated bodies share geometry and one
   skeleton for their close view, distant view, and pulse reveal. */
function makeSoldier(scene,variant=0,identity,initialGun){
  const T=THREE,V=T.Vector3,Q=T.Quaternion,TAU=Math.PI*2,holo=variant===3,ally=variant===4,
    cache=makeSoldier._cache||(makeSoldier._cache={geo:[],far:[],ao:[]}),sat=x=>Math.max(0,Math.min(1,x));
  const person=Number.isInteger(identity)&&identity>=0&&identity<=8?identity:
    holo?0:ally?(cache.squad=(cache.squad??-1)+1)%3:Math.max(0,Math.min(2,variant));
  const style=[0,1,2,1,0,0,2,1,0][person],female=person===3||person===5||person===7,
    lengths=[.747,.856,.677,.832],slot=person,bodyKits=[];
  const [packW,packH,packD]=[[.304,.368,.142],[.266,.306,.122],[.313,.342,.089],[.184,.326,.072],[.281,.297,.129],[.287,.323,.149],[.268,.344,.096],[.225,.319,.077],[.292,.361,.143]][person];
  const radio=person===2||person===0||person===4,radioX=(person===4?-1:1)*(packW*.49+.024);
  let loadout=[0,2,1,3][initialGun]??style,player=false,zone=-1,twilight=false;
  // The entire skinned body and firearm remain a single indexed draw.
  // Equipment permutations are built on first use, never inside a steady pose.
  function build(v,far=false,weapon=style){
    const muzzleZ=lengths[weapon];
    const pos=[],idx=[],uv=[],colors=[],surface=[],sk=[],wt=[],local=new V(),rot=new Q(),offset=new V(),tint=new T.Color();
    const ink=0x11151a,rubber=0x202428,dark=0x293034,steel=0x42494c,edge=0x7c8585,
      fabric=[0x63654d,0x968265,0x333b43,0x505b42,0x70624e,0xba9f78,0x293544,0x41483e,0xbac3c4][person],
      vest=[0x414636,0x6e5944,0x23272b,0x2e352f,0x4f4a36,0x837055,0x242b34,0x262e28,0x869195][person],
      web=[0x64674f,0x857454,0x42474c,0x4c5448,0x61513f,0xa28a67,0x3c4658,0x3a4038,0x9fa8aa][person],
      stripe=0xe06039,trim=[0x8c8e7f,0xaa9673,0x74777a,0x79816c,0x908576,0xc1b698,0x717578,0x838477,0xdde3e2][person],
      // Match the first-person receiver, sight and latch finishes. The
      // skeleton indexes marksman before compact in its muzzle table.
      oxide=[0x3e515e,0x556350,0xab9068,0x444d47][weapon],
      latch=[0xd7692c,0xb6a86c,0x414944,0x986339][weapon];
    const glass=[0x38576c,0x273d50,0x355755,0x293740][weapon],
      skinTone=[0x855842,0x945f46,0x744f39,0x613b2d,0x996b59,0xa37559,0x58362a,0x7d4838,0xb38167][person],
      skinShadow=person===3||person===6?0x4e291d:0x70402b,lip=0x7c443c,beard=person===4?0x716b61:0x271e1c,hair=person===4?0x68635d:0x261c18;
    let bone=0,varSeed=415+style*110,cloth=0,gloss=0,signal=0,organic=0;
    // Surface weights are baked in the indexed mesh. One draw for cloth, painted
    // metal, optics, team tape and exposed skin.
    function swatch(c){
      tint.setHex(c);
      cloth=c===fabric?1:c===web?.54:c===vest?.42:c===lining?.17:c===kitSeam?.23:0;
      gloss=c===glass?1:c===edge?.73:c===steel?.57:c===oxide?.47:c===dark?.36:
        c===ink?(bone===13?.39:.13):c===rubber?.14:.04;
      signal=c===stripe?1:0;
      organic=(c===skinTone||c===skinShadow||c===lip)?255:(c===beard||c===hair)?128:0;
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
      uv.push(.0005,.0005);pos.push(local.x,local.y,local.z);colors.push(tint.r*shade,tint.g*shade,tint.b*shade);
      surface.push(Math.round(255*cloth),Math.round(255*gloss),signal*255,organic);sk.push(bone,0,0,0);wt.push(1,0,0,0);
    }
    function skin(c,rings,n=10,p=1,grain=0){
      if(far){
        n=n>=12?6:5;
        if(rings.length>4)rings=rings.filter((_,i)=>i===0||i===rings.length-1||i%2===1);
      }
      swatch(c);
      const k0=pos.length/3;
      const wrinkles=!far&&(c===fabric||c===web||c===vest)&&rings.length>=6;
      const softness=c===fabric?1:c===web?.66:.43;
      for(let i=0;i<rings.length;i++){
        const [y,w,d,z=0,ao=1,x=0]=rings[i],k=pos.length/3;
        for(let j=0;j<n;j++){
          const a=TAU*(j+.5)/n,u=Math.sin(a),v=Math.cos(a),
            dx=Math.sign(u)*Math.pow(Math.abs(u),p)*w*.5,dz=Math.sign(v)*Math.pow(Math.abs(v),p)*d*.5;
          if(wrinkles&&i>0&&i+1<rings.length){
            const crease=Math.sin(a*2+1.37*bone+17*y)*Math.cos(57*y+a)*softness,tuck=1.-.045*softness+.096*crease;
            add(dx*tuck+x,y+.007*softness*Math.sin(a+4*bone+44*y),dz*tuck+z,ao*(.91+.22*crease+grain*(random()-.5)));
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
    function box(c,x,y,z,w,h,d,rx,ry,rz,caps=3){
      if(far&&c!==stripe&&Math.max(w*h,h*d,w*d)<.005&&Math.max(w,h,d)<.155)return;
      pivot(x,y,z,rx,ry,rz);swatch(c);
      let k=pos.length/3;
      for(let j=0;j<6;j++){
        if((j===1&&!(caps&1))||(j===4&&!(caps&2)))continue;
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
    function rod(c,x1,y1,z1,x2,y2,z2,w,d=w,caps=3){
      const v=new V(x2-x1,y2-y1,z2-z1),h=v.length();
      box(c,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,w,h,d,new Q().setFromUnitVectors(new V(0,1,0),v.normalize()),0,0,caps);
    }
    // Turned hardware, local +Z axis.
    function tube(c,x,y,z,r,len,n=8){
      pivot(x,y,z,Math.PI/2);skin(c,[[-len/2,1.86*r,1.86*r,0,.74],[len/2,2*r,2*r]],n);
    }
    // Field equipment. Tailored circumferences are independent of animation.
    const winter=person===8,lightKit=person===3||person===7,plate=person===2,marine=person===6;
    const girth=winter?1.08:plate?1.04:female?.91:person===4?1.025:1;
    const kitSeam=[0x776f54,0xa18c6a,0x515860,0x6e7359,0x89785f,0xb6a17b,0x525b66,0x6b725c,0xc7c8bc][person];
    const lining=[0x292c26,0x493d2e,0x1b2229,0x272d22,0x362d28,0x665338,0x1d2329,0x30382a,0x555c60][person];
    // Reserve the bottom half texel of the white atlas swatch for local
    // sewing coordinates. Non-cloth parts keep their usual white sample.
    // This reuses UV0 and the two spare channels of the carrier shadow map.
    function panel(c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      const start=pos.length/3;
      bag(c,x,y,z,w,h,d,rx,ry,rz);
      if(far||!cloth||Math.max(w,h,d)<.083)return;
      const side=d>w;
      rot.invert();
      for(let i=start;i<pos.length/3;i++){
        local.fromArray(pos,i*3).sub(offset).applyQuaternion(rot);
        uv[i*2]=(.5+(side?local.z/d:local.x/w)*.95)*.00046;
        uv[i*2+1]=(.5+local.y/h*.96)*.00046;
      }
    }
    function bag(c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      if(far)return box(c,x,y,z,w,h,d,rx,ry,rz);
      // Reserve the denser gussets for large exposed bags. Slim straps,
      // inserts and side pouches use the four-section bevel.
      if(z>-.115&&Math.min(w,h,d)<.081)return soft(c,x,y,z,w,h,d,rx,ry,rz);
      pivot(x,y,z,rx,ry,rz);
      // Soft kit bunches at the lower gusset and narrows at the zipper.
      // Keep the attachment surface flat against the carrier.
      if((c===web||c===vest||c===fabric)&&Math.max(w,h)>.105&&Math.min(w,d)>.046){
        const toward=z<0?-1:1;
        skin(c,[[-.5*h,.73*w,.69*d,0,.34],[-.43*h,.95*w,.91*d,0,.67],
          [-.27*h,w,d,.025*d*toward,.98],[-.09*h,.972*w,.96*d,0,.8,.009*w],
          [.14*h,.99*w,d,.034*d*toward,1.07],[.342*h,.95*w,.93*d,0,.93],
          [.433*h,.883*w,.82*d,0,1.21],[.49*h,.73*w,.58*d,0,.97]],w>.16?12:8,.47,.21);
        return;
      }
      skin(c,[[-.5*h,.84*w,.79*d,0,.44],[-.416*h,.98*w,.94*d,0,.79],[-.04*h,w,d,0,.94],[.385*h,w,.95*d,0,1.03],[.49*h,.88*w,.76*d,0,1.14]],8,.34,.14)
    }
    // A bent strap follows the actual plate instead of bridging across it.
    function lineKit(c,width,depth,...path){
      if(far)return;
      // Adjacent sections meet inside a strap. Keep its two exposed caps.
      for(let i=3;i<path.length;i+=3){
        const caps=(i===3?2:0)|(i+3===path.length?1:0);
        rod(c,path[i-3],path[i-2],path[i-1],path[i],path[i+1],path[i+2],width,depth,caps)
      }
    }
    // Strips wrap around the body, following a fitted path through the
    // lumbar pad, flanks and rib cage. Inset the hem on both long edges.
    function wrapKit(c,side,path,h,rise=0,padding=.008){
      pivot(0,0,0);swatch(c);
      for(let i=0;i<path.length;i++){
        const [x,y,z]=path[i],u=i/(path.length-1),j=pos.length/3;
        for(let k=0;k<4;k++){
          const inset=k===0||k===3,p=inset?0:padding;
          const t=[0,.135,.86,1][k];
          add((x+p)*side,y+rise+(t-.5)*h,z*(1+p*3),[.35,.84,1.09,.83][k]);
          uv[uv.length-2]=(.03+.94*u)*.00046;
          uv[uv.length-1]=(.03+.94*t)*.00046;
          if(i&&k){
            const a=j+k;
            if(side===1)idx.push(a-5,a-4,a,a-5,a,a-1);
            else idx.push(a-5,a,a-4,a-5,a-1,a);
          }
        }
      }
    }
    function claspKit(x,y,z,w){
      if(far)return;
      box(ink,x,y,z,w,.029,.013);
      box(steel,x,y,z+Math.sign(z)*.006,w*.72,.017,.007);
      box(web,x,y,z+Math.sign(z)*.01,w*.48,.022,.006);
    }
    // Scalloped shell and fleece profiles. Tension follows diagonal compression
    // lines around the elbow/knee and pools into folds near cuff and ankle.
    function tailoring(c,profile,s,p,fold,n=12){
      pivot(0,0,0);swatch(c);
      if(far){
        return skin(c,profile.filter((r,i)=>!i||i===profile.length-1||i%3===1).map(([y,w,d,z,a])=>[y,w*s,d*s,z,a]),10,p)
      }
      const first=pos.length/3,thigh=bone===7||bone===10,calf=bone===8||bone===11;
      const upper=bone===3||bone===5,side=bone===3||bone===4||bone===7||bone===8?-1:1;
      // Creases on the compression side of joints recede into smoother
      // cloth on the opposite side. These profiles are baked once.
      const sections=[];
      for(let k=0;k<profile.length;k++){
        const row=profile[k],next=profile[k+1];
        sections.push(row);
        if(!next||bone<3||next[0]-row[0]<.032)continue;
        const y=row[0];
        if(thigh?y>-.16||y<-.41:calf?y<-.26:upper?y>-.06:y<-.27)continue;
        sections.push([(y+next[0])*.5,(row[1]+next[1])*.5,(row[2]+next[2])*.5,
          ((row[3]||0)+(next[3]||0))*.5,1,true]);
      }
      profile=sections;
      for(let r=0;r<profile.length;r++){
        const [y,w,d,z=0,ao=1,tuck]=profile[r],start=pos.length/3;
        const belly=Math.max(0,1-Math.pow((y+(thigh?.064:calf?.153:.072))/(thigh?.164:calf?.127:.119),2));
        for(let j=0;j<n;j++){
          const angle=(j+.37)*TAU/n,u=Math.sin(angle),v=Math.cos(angle);
          const wav=Math.sin(2*angle+bone*1.72+y*9+person*.36),flute=Math.cos(3*angle-y*24+.94*bone);
          const flex=(r&&r+1<profile.length?fold:0);
          const compression=tuck?flex*(.49-.27*v+.24*Math.sin(2*angle+37*y+bone)):0;
          const crease=flex*(wav*.044+flute*.033)-.125*compression;
          const grain=Math.cos(y*125+angle*2+4*flute);
          const bias=(.96+.055*wav+.066*flute+crease*2.1)*(.95+flex*(grain*.128+.057*Math.sin(6*angle+24*y)));
          const rear=Math.max(0,-v),inside=Math.max(0,-side*u);
          const bulk=belly*(thigh?.024:calf?.013:upper?.01:0);
          const contact=thigh?1-belly*(.25*inside+.18*rear):upper?1-.25*inside:bone===1?1-.28*rear:1;
          add(Math.sign(u)*Math.pow(Math.abs(u),p)*w*s*(.5+crease*.61)+bulk*u*.36,
              y+flex*(.013*wav+.0044*flute+.008*side*u),
              z+Math.sign(v)*Math.pow(Math.abs(v),p)*d*s*(.5+crease*.73)-bulk*rear,
              ao*bias*contact*(1-.29*compression)*(.95+.1*random()));
          // The unused white texel doubles as signed displacement data.
          // Wrinkles close up on the inside of a bent elbow or knee.
          if(bone>=3&&flex){
            const nearJoint=1-sat(Math.abs(y+(upper?.263:thigh?.356:.053))/.126),
              inside=thigh||calf?.54-.41*v:.55+.36*v,
              ripple=flute*.33+wav*.23+grain*.44;
            uv[uv.length-1]+=.00049*nearJoint*inside*flex*ripple
          }
          if(r){const a=start+j,b=start+(j+1)%n;idx.push(a-n,b-n,a,a,b-n,b)}
        }
      }
      const end=pos.length/3-n;
      for(let j=1;j<n-1;j++)idx.push(first,first+j+1,first+j,end,end+j,end+j+1)
    }
    bone=0;
    tailoring(fabric,[[-.127,.218,.172,-.013,.5],[-.102,.304,.224,-.018,.72],[-.062,.351,.259,-.019],[-.015,.372,.259,-.008],[.018,.367,.248],[.04,.356,.247,0,.54],[.097,.335,.22]],female?.96:1,.83,.53);
    loft(lining,0,.054,0,[[-.033,.363,.253,0,.51],[-.027,.384,.27],[.024,.382,.269],[.036,.36,.24]],12,.73);
    if(!far){
      box(ink,0,.056,.13,.09,.052,.019);
      box(steel,-.019,.058,.142,.03,.033,.01);
      // The belt is mounted on the pelvis and counter-rotates against
      // the ruck. Soft lumbar pad, individual flaps, two loadout families.
      panel(lining,0,.047,-.118,.312,.086,.057,.08);
      for(const side of [-1,1]){
        box(web,.131*side,.051,.101,.027,.081,.022,0,side*.63);
        // Waist webbing and restraint loops hug the belt instead of
        // protruding as hip blocks. Far actors retain their basic outline.
        const beltPath=[[.12,.05,-.124],[.163,.049,-.097],[.19,.044,-.05],
          [.194,.041,.001],[.188,.042,.048],[.16,.047,.096],[.121,.054,.12]];
        wrapKit(vest,side,beltPath,.073,0,.009);
        for(const z of [-.054,.048]){
          const x=side*.191;
          box(web,x,.043,z,.018,.07,.029,0,side*(z<0?-1:1)*.26);
          box(lining,x+side*.009,.064,z,.009,.015,.032)
        }
        box(web,.134*side,.045,-.132,.023,.087,.024,0,-side*.45);
        box(steel,.135*side,.048,-.148,.026,.016,.008,0,-side*.45);
      }
      if(lightKit||person===1||person===4){
        const side=person===3||person===4?-1:1,x=.071*side;
        panel(vest,x,.032,-.139,.152,.123,.095,.096,-side*.17,.077*side);
        panel(web,x,.065,-.179,.147,.056,.027,.15,-side*.17,.077*side);
        lineKit(lining,.024,.007,x,.087,-.19,x,.057,-.201,x,.002,-.187);
        claspKit(x,.034,-.197,.035);
        // Offset cylindrical tool in a retention loop.
        pivot(-x,.042,-.156,.034,0,-.17*side);
        skin(dark,[[-.075,.042,.043],[-.068,.051,.051],[.038,.051,.051],[.047,.061,.061],[.069,.061,.061]],9);
        for(let i=0;i<2;i++)box(web,-x,.013+i*.042,-.174,.065,.023,.023,.06,side*.127,-.17*side);
        clip(-x*.43,.052,-.195);
      }else if(winter||person===0||person===5){
        // Rolled rain cover, compressing beneath both keeper straps.
        pivot(0,.039,-.144,0,.016,1.525);
        skin(person===5?vest:web,[[-.144,.077,.056],[-.13,.096,.093],[-.09,.093,.097],
          [-.064,.08,.089],[-.031,.105,.112],[.016,.112,.108],[.072,.085,.086],
          [.105,.104,.092],[.14,.086,.073]],10,.82,.28);
        for(const side of [-1,1]){
          const x=.074*side;
          lineKit(lining,.028,.013,x,.069,-.128,x,.075,-.168,x,.056,-.192,x,.003,-.191,x,-.006,-.139);
          claspKit(x,.034,-.2,.032)
        }
      }else{
        panel(vest,0,.032,-.143,.229,.119,.101,.079);
        panel(web,0,.029,-.184,.191,.086,.034,.056);
        zip(0,.073,-.197,.178);
        for(const side of [-1,1]){
          const x=.071*side;
          lineKit(lining,.017,.014,x,.082,-.164,x,.065,-.205,x,.001,-.209,x,-.017,-.17);
          box(steel,x,.029,-.216,.023,.02,.009);
          box(ink,x,.029,-.222,.012,.009,.004)
        }
        box(lining,0,.03,-.203,.065,.041,.008);
        const crossColor=marine?0x8e9da0:0xa26652;
        box(crossColor,0,.03,-.21,.031,.01,.004);
        box(crossColor,0,.03,-.21,.01,.031,.005)
      }
    }
    bone=1;
    // Raised neck, ventilated lower hem and chamfered ballistic insert.
    tailoring(fabric,[[-.137,.32,.215,-.006,.63],[-.107,.345,.237,-.008],[-.066,.362,.25,-.007,.82],[-.046,.343,.238,-.009,.63],[-.023,.37,.256,-.006],[.004,.355,.237,-.002,.75],[.031,.366,.241],[.098,.351,.233],[.176,.379,.248],[.237,.396,.248],[.312,.494,.239],[.341,.519,.223],[.364,.476,.219],[.394,.418,.196],[.416,.304,.185],[.43,.163,.152]],girth,.89,.54,16);
    // Graduated neck seal. Let the head overlap the cowl through pitch
    // changes while avoiding the straight top edge of a tube at the nape.
    loft(lining,0,0,.006,[[.347,.215,.188],[.379,.197,.173],[.433,.169,.169],[.516,.111,.119,.027]],12,.93);
    if(!far){
      pivot(0,.448,.009,.13,.12,person%2?.076:-.092);
      skin(plate||marine?dark:vest,[[-.025,.221,.198,0,.49],[-.009,.227,.202,0,.88],
        [.005,.21,.196,-.006,.61],[.02,.205,.189,0,.98],[.034,.175,.165,.005,.71],
        [.053,.154,.13,.015,.63]],12,.88,.27);
    }
    const plateWidth=female?.923:1;
    loft(vest,0,0,0,[[.027,.331*plateWidth,.243,0,.54],[.048,.371*plateWidth,.26],[.105,.379*plateWidth,.274],[.187,.395*plateWidth,.281],[.24,.393*plateWidth,.281],[.285,.35*plateWidth,.267],[.331,.283*plateWidth,.227],[.349,.238*plateWidth,.213]],12,.59,.19);
    if(person===5||person===7||winter||person===4){
      const c=person===5?0xa58a64:person===4?0x574338:winter?0x999f9b:0x3a3b32;
      pivot(0,.409,.003,.153,0,.064);
      skin(c,[[-.064,.275,.249,0,.37],[-.043,.315,.278],[-.026,.297,.271,0,.79],[-.016,.329,.274],[-.007,.285,.247,0,.64],[.014,.295,.251],[.037,.268,.226],[.056,.209,.192]],14,.95,.28);
      if(!far){
        if(person===5)swatchRings(14,8,1067,790,77,24,.87);
        if(person===4)swatchRings(14,8,696,781,21,17,1.16);
        if(winter)swatchRings(14,8,1054,1201,78,43,.85);
        if(person===7)swatchRings(14,8,638,1204,91,37,.91);
        lineKit(lining,.006,.005,-.124,.412,.064,-.035,.364,.141,.096,.405,.091);
        if(person===5||person===4){
          pivot(.097,.31,.144,-.28,-.23,.36);
          skin(c,[[-.081,.029,.019],[-.069,.063,.025,0,.64],[-.042,.067,.034],[.034,.064,.039,0,.8],[.091,.078,.03]],10,.74,.19);
          swatchRings(10,5,...(person===5?[1067,792,39,19,.79]:[693,781,22,18,1.06]));
        }
      }
    }else{
      // An offset neck gaiter bridges the rotating head and the shoulders.
      // Its top lip folds back at an angle instead of exposing the neck seam.
      pivot(0,.407,.002,.125,0,person===1||marine?.097:-.088);
      skin(plate||marine?web:fabric,[[-.048,.329,.212,0,.44],[-.029,.321,.227,0,.88],
        [-.013,.306,.238,-.005,1.14],[-.006,.264,.219,-.005,.67],[.014,.278,.237,-.005,.98],
        [.026,.257,.215,-.005,.71],[.039,.255,.232,-.005,.96],[.054,.219,.201,0,.84],
        [.068,.195,.197,0,.95]],14,.91,.21);
      if(!far){
        pivot(0,.429,.002,.136,.12,person===1||marine?-.128:.146);
        skin(vest,[[-.024,.249,.211,-.008,.57],[-.014,.278,.238,-.004,.81],[.003,.27,.23,-.005,.98],[.011,.25,.216,-.004,1.17]],14,.93,.16);
      }
    }
    for(const side of [-1,1]){
      const x=side*plateWidth;
      if(far)panel(vest,.166*x,.139,-.004,.061,.155,.191,.03,0,side*.065);
      else{
        // Curved flanks meet the rear carrier under a diagonal tension
        // strap. The lower edge follows the line of the floating ribs.
        const flank=[[.103,.139,-.155],[.15,.131,-.122],[.182,.127,-.086],
          [.198,.129,-.034],[.198,.134,.028],[.184,.14,.079],
          [.154,.149,.122],[.122,.153,.144]].map(([x,y,z])=>[x*plateWidth,y,z]);
        wrapKit(lining,side,flank,.16,0,.008);
        const straps=flank.map(([x,y,z])=>[x+.007,y,z*1.026]);
        for(let k=-1;k<=1;k++)wrapKit(k?web:vest,side,straps,.033,k*.044,.008);
        lineKit(vest,.036,.015,.105*x,.068,-.171,.165*x,.103,-.132,.191*x,.152,-.095,.207*x,.208,-.052);
        lineKit(kitSeam,.005,.006,.145*x,.089,-.155,.187*x,.134,-.109,.21*x,.197,-.062);
        box(lining,.191*x,.142,-.111,.043,.039,.023,0,-.63*side,-.46*side);
        box(steel,.196*x,.142,-.12,.032,.013,.012,0,-.63*side,-.46*side)
      }
      panel(web,.146*x,.375,0,.079,.078,.229,-.108,0,-side*.238);
      if(!far){
        // Fabric along the outside edge of the shoulder follows the slope
        // of the trapezius. Narrow piping catches the grazing rim light.
        lineKit(vest,.017,.01,.179*x,.388,.088,.191*x,.395,.015,.198*x,.383,-.061,.202*x,.352,-.095,.193*x,.292,-.108);
        lineKit(kitSeam,.004,.006,.185*x,.392,.088,.198*x,.401,.015,.202*x,.388,-.062,.207*x,.355,-.096);
      }
      if(!far)panel(web,.123*x,.316,.107,.066,.125,.052,-.239,0,-side*.29);
      if(!far){
        // Follow the slope of the collar with folded load-bearing webbing.
        lineKit(vest,.032,.013,.159*x,.359,-.106,.164*x,.397,-.074,.159*x,.413,.021,.144*x,.399,.069);
        lineKit(kitSeam,.004,.006,.17*x,.361,-.115,.177*x,.398,-.078,.172*x,.418,.021);
        box(lining,.163*x,.377,-.109,.047,.034,.02,-.32,side*.13,-.13*side);
        box(web,.163*x,.378,-.119,.026,.03,.014,-.32,side*.13,-.13*side);
        claspKit(.124*x,.318,.138,.061);
        lineKit(lining,.009,.012,.15*x,.277,.124,.143*x,.362,.115,.126*x,.396,.055,.149*x,.373,-.095);
        // Quick-release buckle seated in the raised shoulder pad.
        lineKit(vest,.031,.018,.151*x,.365,-.103,.168*x,.351,-.13,.187*x,.286,-.126,.17*x,.202,-.132);
        lineKit(lining,.01,.008,.152*x,.365,-.116,.17*x,.344,-.139,.187*x,.285,-.139,.17*x,.211,-.144);
        claspKit(.182*x,.298,-.143,.037);
      }
    }
    // Angled shingle flaps with elastic retention, zipper channel and pull.
    const chestN=lightKit?2:3;
    for(let k=0;k<chestN;k++){
      const u=(k-(chestN-1)*.5),x=u*.088;
      if(!far)panel(ink,x,.148,.156,.078,.162,.052,-.073,.11*u);
      panel(web,x,.114,.176,.091,.144,.074,-.053,.106*u);
      if(!far){
        box(vest,x,.155,.209,.087,.026,.017,0,.095*u);
        box(lining,x,.102,.215,.027,.092,.006);
        box(steel,x,.081,.218,.015,.012,.004);
        lineKit(rubber,.006,.007,x-.03,.158,.211,x-.021,.237,.157,x+.023,.237,.157,x+.029,.155,.213);
      }
    }
    if(!far){
      panel(vest,0,.273,.136,.193,.079,.027,-.143);
      box(lining,0,.306,.151,.157,.007,.007,-.12);
      box(kitSeam,.061,.296,.156,.007,.023,.006,0,0,-.38);
      box(rubber,-.021,.272,.151,.104,.035,.007);
      for(let j=-1;j<=1;j++)box(j?kitSeam:stripe,-.021+j*.021,.272,.157,.011,.023,.005,0,0,-.46);
      panel(dark,.158*plateWidth,.238,.117,.061,.084,.041,-.08,.29,-.04);
      for(let k=0;k<4;k++)box(ink,.163*plateWidth,.237+k*.008,.139,.039,.004,.007,0,.23);
      lineKit(rubber,.009,.009,.16*plateWidth,.27,.125,.184,.338,.093,.168,.373,.021,.143,.326,-.118);
    }
    // The pack is visible continuously from the shoulder camera. Pads, tools
    // and harnesses follow the ribcage. Load tension falls off toward
    // the free bottom corners. Shoulder anchor points stay on the spine.
    bone=17;

    const packZ=-.128-packD*.5,backZ=-.128-packD,topY=.187+packH*.5;
    const shellColor=person===4||winter||person===0?fabric:vest;
    if(!far)panel(lining,0,.19,-.141,packW+.024,packH-.016,.052);
    panel(shellColor,0,.187,packZ,packW,packH,packD);
    // Single-sided embroidery on a dark canvas tab. The stencil is geometry,
    // including the operator number, so the software path needs no font atlas.
    function fieldTag(x,y,z,w){
      if(far)return;
      w*=.84;
      const r=w/40;
      box(lining,x,y,z,w,13*r,.008);
      const glyphs=[[[2,0,5,0,6,1,6,7,5,8,2,8,1,7,1,1,2,0]],
        [[0,0,2,8,4,8,6,0],[1,3,5,3]],[[1,6,3,8,3,0],[1,0,5,0]],
        [[0,7,1,8,5,8,6,7,6,5,0,0,6,0]],[[0,8,6,8,6,5,5,4,6,3,6,1,5,0,0,0],[2,4,5,4]],
        [[4,0,4,8,0,3,0,2,6,2]],[[6,8,0,8,0,4,5,4,6,3,6,1,5,0,0,0]],
        [[6,8,2,8,0,6,0,1,1,0,5,0,6,1,6,4,0,4]],[[0,8,6,8,2,0]],
        [[1,4,0,5,0,7,1,8,5,8,6,7,6,5,5,4,1,4,0,3,0,1,1,0,5,0,6,1,6,3,5,4]],
        [[0,0,4,0,6,2,6,7,5,8,1,8,0,7,0,4,6,4]]];
      pivot(x,y,z-.0043);
      for(const [letter,start] of [[0,2],[1,10],[0,23],[person+2,31]]){
        swatch(winter?0xdadbd7:0xb8b19b);
        for(const stroke of glyphs[letter])for(let j=2;j<stroke.length;j+=2){
          const dx=stroke[j]-stroke[j-2],dy=stroke[j+1]-stroke[j-1],
            s=.71/Math.hypot(dx,dy),k=pos.length/3;
          for(const a of [-1,1])for(const b of [-1,1]){
            const i=a<0?j-2:j;
            add((20-start-stroke[i]-s*(a*.56*dx-b*dy))*r,(stroke[i+1]-4+s*(a*.56*dy+b*dx))*r,0,1);
          }
          idx.push(k,k+2,k+1,k+1,k+2,k+3)
        }
      }
      box(stripe,x+.0005,y,z-.0046,r*1.8,9*r,.002,0,0,-.25)
    }
    function clip(x,y,z){
      lineKit(steel,.006,.007,x-.012,y+.014,z,x-.006,y+.027,z,x+.01,y+.027,z,
        x+.016,y+.017,z,x-.001,y-.031,z,x-.017,y-.03,z,x-.021,y-.023,z);
      if(!far)rod(0xb8ab8a,x-.021,y-.023,z,x-.012,y+.014,z,.006,.006);
    }
    // Curved shoulder yoke, webbing, fabric piping and the drag handle.
    if(!far){
      for(const s of [-1,1]){
        const x=s*packW*.403;
        lineKit(lining,.009,.009,x,.052,backZ+.004,x*1.11,.128,backZ-.002,x*1.05,.295,backZ+.002,x*.83,topY-.007,backZ+.018);
        lineKit(web,.026,.016,x,.083,backZ-.008,x,.21,backZ-.009,x*.73,topY-.015,backZ-.004,x*.69,topY+.004,packZ);
        claspKit(x,.225,backZ-.016,.034);
        lineKit(web,.047,.023,x*.84,topY-.041,packZ,x*1.13,.351,-.132,.142*s,.381,-.075);
        lineKit(lining,.014,.01,x*.81,topY-.027,packZ-.01,x*1.12,.36,-.141,.14*s,.392,-.079);
        box(kitSeam,x+.006*s,.273,backZ-.019,.004,.05,.004,0,0,-.19*s);
        lineKit(web,.018,.006,x,.216,backZ-.028,x+s*.005,.193,backZ-.034,x+s*.014,s===1?.145:.175,backZ-.024);
        box(lining,x+s*.013,s===1?.148:.178,backZ-.028,.02,.006,.007,0,0,.17*s);
      }
      lineKit(lining,.021,.019,-.073,topY-.023,packZ,-.042,topY+.024,packZ,.049,topY+.024,packZ,.074,topY-.024,packZ);
      box(web,0,topY+.023,packZ,.086,.024,.022);
      // The grab handle and zipper have their own pale woven selvage.
      box(kitSeam,0,topY+.031,packZ-.012,.076,.003,.003);
      if(plate||person===0||person===4||person===7){
        const x=packW*.32;
        lineKit(lining,.009,.009,-x,topY-.058,backZ-.014,-x*.67,topY-.029,backZ-.006,
          x*.72,topY-.029,backZ-.006,x,topY-.054,backZ-.016);
        box(steel,-x*.73,topY-.034,backZ-.016,.018,.009,.008,0,0,.25);
        lineKit(kitSeam,.005,.006,-x*.73,topY-.033,backZ-.02,-x*.82,topY-.058,backZ-.029,-x*.75,topY-.067,backZ-.025)
      }
    }
    function bedroll(y,z,w,color){
      pivot(0,y,z,0,.034,Math.PI/2);
      skin(color,[[-w,.089,.093],[-w+.012,.118,.11],[-w*.64,.097,.094],[-w*.34,.108,.122],[w*.28,.126,.115],[w*.6,.098,.095],[w*.91,.117,.118],[w,.094,.093]],10,.91,.25);
      for(const s of [-1,1]){
        pivot(s*.59*w,y,z,0,0,Math.PI/2);skin(lining,[[-.016,.123,.125],[.016,.123,.125]],10);
        claspKit(s*.59*w,y-.017,z-.06,.029)
      }
    }
    function zip(x,y,z,w){
      if(far)return;
      box(lining,x,y,z,w,.008,.008);
      box(kitSeam,x,y+.006,z+.001,w*.97,.003,.005);
      box(steel,x-.39*w,y,z-.007,.019,.009,.009);
      lineKit(lining,.006,.007,x-.39*w,y,z-.01,x-.41*w,y-.027,z-.016,x-.36*w,y-.039,z-.014);
    }
    const z=backZ;
    if(person===0){
      // Patrol ruck. A gathered lid overlaps two independently cinched pouches.
      panel(fabric,0,.292,z-.009,.238,.128,.092,.13);
      fieldTag(0,.294,z-.058,.143);
      for(const s of [-1,1]){
        const x=.059*s;
        panel(web,x,.134,z-.026,.117,.176,.098,-.027,s*.109);
        panel(vest,x,.181,z-.067,.108,.061,.037,-.184,s*.097);
        lineKit(lining,.024,.008,x,.213,z-.081,x,.183,z-.09,x,.093,z-.079);
        claspKit(x,.132,z-.086,.037);
      }
      zip(0,.248,z-.056,.184);
      clip(.083,.248,z-.082);
      panel(vest,-.15,.142,packZ,.078,.194,.126,.09)
    }else if(person===1){
      // Scout satchel with angled map wallet and a web sling.
      bedroll(topY-.006,z+.013,.169,fabric);
      panel(web,-.009,.136,z-.014,.221,.179,.072,-.054,.03,.074);
      panel(vest,.005,.148,z-.047,.18,.116,.028,.02,.03,.074);
      zip(0,.217,z-.058,.184);
      lineKit(lining,.037,.012,-.123,.033,z-.018,-.084,.095,z-.07,.08,.244,z-.067,.119,.306,z-.042);
      claspKit(-.038,.136,z-.079,.049);
      clip(.061,.115,z-.075);
      fieldTag(.006,.259,z-.015,.137)
    }else if(plate){
      // Rigid inset plate, overlapping magazine sleeves and a folded trauma strap.
      panel(dark,0,.211,z-.008,.241,.263,.059,-.023);
      panel(ink,0,.267,z-.043,.194,.079,.021);
      fieldTag(0,.269,z-.056,.164);
      for(let j=-1;j<=1;j++){
        const x=j*.072;
        if(!far)panel(rubber,x,.145,z-.049,.068,.142,.051,-.043,.02*j);
        panel(web,x,.103,z-.069,.071,.111,.063,-.037,.04*j);
        lineKit(lining,.009,.01,x-.025,.139,z-.104,x-.021,.213,z-.077,x+.02,.21,z-.077,x+.024,.146,z-.104);
        if(!far){
          box(lining,x,.108,z-.102,.07,.024,.009,0,.04*j);
          box(vest,x,.111,z-.108,.057,.018,.005,0,.04*j);
          box(kitSeam,x,.117,z-.112,.052,.002,.002,0,.04*j);
        }
      }
      panel(vest,-.159,.136,packZ,.08,.191,.12,.119);
      lineKit(0x955e42,.018,.012,-.167,.202,packZ-.054,-.176,.194,packZ-.081,-.175,.142,packZ-.079,-.149,.15,packZ-.063);
      clip(-.118,.227,z-.047)
    }else if(lightKit){
      // Trail hydration system or a low-visibility hooded infiltrator.
      panel(person===3?web:vest,0,.165,z,.158,.248,.065);
      if(person===3){
        for(const s of [-1,1]){
          lineKit(0x978b61,.006,.006,s*.068,.062,z-.033,-s*.07,.121,z-.047,s*.067,.181,z-.041,-s*.068,.24,z-.032);
          lineKit(lining,.009,.01,s*.071,.055,z-.026,s*.074,.167,z-.028,s*.074,.249,z-.024);
        }
        tube(ink,0,.153,z-.045,.032,.014,10);
        tube(0x615444,0,.153,z-.054,.024,.01,10);
        if(!far)box(kitSeam,0,.153,z-.061,.036,.006,.005,0,0,.45);
        fieldTag(0,.295,z-.029,.123)
      }else{
        panel(lining,-.012,.138,z-.034,.147,.163,.039,.075,0,-.097);
        lineKit(web,.041,.018,-.086,.041,z-.044,-.029,.129,z-.064,.086,.287,z-.025);
        claspKit(.026,.205,z-.06,.045);
        clip(-.044,.119,z-.081);
        loft(lining,.121,.16,packZ,[[-.092,.048,.05],[-.083,.072,.074],[.075,.071,.075],[.082,.052,.058]],8,.83);
        if(!far)box(0x65423a,.121,.158,packZ-.031,.072,.036,.018);
        fieldTag(0,.282,z-.036,.114)
      }
      lineKit(person===3?0x8c8063:lining,.015,.016,.075,.232,z-.015,.118,.335,packZ,.152,.383,-.072,.184,.36,.042,.134,.272,.112)
    }else if(person===4){
      // Command radio case, recessed controls and a wire routed to the headset.
      panel(lining,0,.18,z-.011,.209,.218,.085);
      panel(web,.004,.132,z-.039,.207,.129,.061);
      if(!far){
        for(let j=-1;j<2;j++)box(steel,j*.052,.244,z-.052,.039,.032,.019);
        for(let j=-1;j<2;j++)tube(ink,j*.052,.244,z-.064,.012,.012,8);
        lineKit(ink,.013,.013,-.075,.232,z-.077,-.142,.268,z-.038,-.153,.346,-.144,-.114,.414,-.082);
        zip(0,.174,z-.073,.178);
        fieldTag(.007,.117,z-.074,.148)
      }
    }else if(person===5){
      // Desert gear. Canteen, wrapped groundsheet and sandy dust flap.
      bedroll(.036,z+.016,.182,kitSeam);
      panel(web,0,.192,z-.018,.199,.182,.089,-.039);
      panel(fabric,0,.214,z-.056,.207,.102,.046,-.172);
      fieldTag(0,.224,z-.083,.137);
      for(const s of [-1,1]){
        lineKit(lining,.02,.013,s*.073,.249,z-.074,s*.071,.177,z-.09,s*.074,.097,z-.064);
        claspKit(s*.071,.156,z-.083,.03)
      }
      loft(0x65593b,-.15,.138,packZ,[[ -.093,.064,.069],[-.08,.102,.121],[.043,.102,.107],[.065,.048,.063],[.082,.051,.058]],10,.67);
      panel(vest,-.151,.111,packZ,.107,.12,.126);
      if(!far)box(ink,-.15,.229,packZ,.039,.025,.041)
    }else if(marine){
      // Brushed twin cylinders, valves, pressure hoses and cradle straps.
      for(const s of [-1,1]){
        const x=.059*s;
        loft(steel,x,.18,z,[[ -.148,.058,.054],[-.129,.099,.099],[.106,.099,.098],[.126,.066,.069],[.132,.041,.042]],12,.95);
        if(!far){
          box(edge,x,.32,z,.029,.039,.034);
          tube(ink,x,.335,z-.018,.019,.021);
          tube(0x99784d,x,.335,z-.029,.013,.008);
          lineKit(rubber,.014,.014,x,.342,z,x*.72,.373,-.192,s*.083,.384,-.131,s*.136,.37,-.076);
          pivot(x,.27,z);
          skin(0xb88a3a,[[-.007,.102,.101],[.007,.102,.101]],12);
          for(let k=0;k<2;k++)box(lining,x,.088+.141*k,z-.049,.103,.036,.017)
        }
      }
      fieldTag(0,.156,z-.054,.144);
      for(let k=0;k<2;k++)box(web,0,.088+k*.141,z-.057,.222,.025,.015)
    }else if(winter){
      // Alpine summit pack with a bright ice tool and a loop of climbing rope.
      bedroll(topY-.012,z+.022,.181,fabric);
      panel(fabric,0,.166,z-.021,.216,.205,.082);
      fieldTag(0,.231,z-.066,.14);
      zip(0,.192,z-.065,.174);
      const orange=0xb8602f;
      rod(orange,-.132,.03,z-.086,-.094,.342,z-.068,.022,.016);
      lineKit(steel,.019,.022,-.164,.326,z-.066,-.103,.348,z-.068,-.047,.339,z-.067,-.038,.324,z-.064);
      if(!far){
        rod(ink,-.136,.021,z-.088,-.126,.11,z-.083,.024,.022);
        for(let j=0;j<3;j++){
          const pts=[];
          for(let k=0;k<=10;k++){
            const a=k*TAU/10;
            pts.push(.034+(.062-j*.006)*Math.sin(a)+.026*Math.cos(a),.112+(.066-j*.004)*Math.cos(a),z-.071-.003*j)
          }
          lineKit(j===1?0x795e43:0xa58355,.009,.009,...pts)
        }
        box(vest,.032,.11,z-.085,.029,.165,.018,0,0,-.37);
        clip(.079,.177,z-.096);
        for(let j=0;j<2;j++)box(lining,-.125+j*.016,.106+j*.139,z-.092,.059,.017,.014,0,0,.083)
      }
    }
    if(radio){
      const side=person===4?-1:1,x=radioX;
      panel(ink,x,.188,packZ,.066,.204,.092);
      // The radio bends above the loaded section of the whip.
      if(!far){
        box(rubber,x,.351,packZ-.01,.021,.015,.021);
        for(let i=0;i<3;i++)box(dark,x+.006*side,.352+.008*i,packZ-.011,.016,.004,.016);
        bone=18;
        rod(rubber,x+.006*side,.343,packZ-.01,x+.033*side,plate?.582:.492,packZ-.036,.005);
        box(rubber,x+.033*side,plate?.582:.492,packZ-.036,.008,.014,.008);
        bone=17
      }
      if(!far){
        box(steel,x,.307,packZ,.026,.038,.031);
        rod(dark,x,.314,packZ-.004,x+.008*side,.357,packZ-.009,.014);
        // Cable leaves the radio under compression and curves toward
        // the shoulder clips without crossing the head joint.
        lineKit(ink,.009,.009,x-side*.017,.281,packZ-.008,x-side*.027,.316,packZ-.025,
          side*.143,.36,-.201,side*.116,.389,-.166,side*.115,.402,-.108);
        box(steel,side*.142,.361,-.204,.018,.013,.013,0,.17,-.21*side);
        for(let k=0;k<2;k++)box(web,x,.143+k*.063,packZ-.046,.077,.031,.011);
        lineKit(rubber,.009,.009,x,.279,packZ-.004,x-.026*side,.312,packZ-.017,.134*side,.327,-.16,.122*side,.38,-.094);
        for(let k=0;k<3;k++)box(steel,x,.242+k*.008,packZ-.045,.038,.004,.005)
      }
    }
    // A padded suspension harness, actual cam buckles and double stitch
    // rows. The strip follows each load profile, rather than a flat decal.
    // Its section is convex so that the two exposed edges pick up light.
    if(!far){
      const tape=[0x887f59,0x998259,0x667576,0x716e50,0x857351,0xb59c76,0x646b75,0x615d46,0xa9a899][person];
      const hook=plate||marine||winter?0x898d88:0x9c8865;
      function webbing(path,width,shade){
        pivot(0,0,0);swatch(tape);cloth=.38;
        let v=0;
        for(let n=0;n<path.length;n++){
          const [x,y,z]=path[n],a=path[Math.max(n-1,0)],e=path[Math.min(n+1,path.length-1)],
            dx=e[0]-a[0],dy=e[1]-a[1],k=width/Math.max(.0001,Math.hypot(dx,dy));
          v+=Math.hypot(x-a[0],y-a[1],z-a[2]);
          for(let j=0;j<6;j++){
            const w=[-.5,-.44,-.36,.36,.44,.5][j]*k,i=pos.length/3;
            const d=[-.0024,.001,.002,.002,.001,-.0024][j];
            add(x+dy*w,y-dx*w,z-d,shade*[.27,.84,1.12,.91,.77,.29][j]);
            // A spare UV range addresses the white texel of the face atlas.
            uv[i*2]=.00066+j*.00006;uv[i*2+1]=v*.00148;
            if(n&&j)idx.push(i-7,i-1,i-6,i-6,i-1,i);
          }
        }
      }
      function buckle(x,y,z,w,angle){
        // Cartridge-shaped cam frame with real gaps under the corners.
        const c=Math.cos(angle),s=Math.sin(angle);
        function batten(color,h,v,depth,width,height){
          box(color,x+c*h-s*v,y+s*h+c*v,z-depth,width,height,.005,0,0,angle)
        }
        for(const k of [-1,1]){
          batten(ink,k*w*.47,0,.002,.007,.034);
          batten(hook,0,k*.015,.004,w,.005)
        }
        batten(steel,0,0,.006,w,.009);
        batten(web,0,-.004,.01,w*.73,.014);
        batten(tape,0,-.001,.013,w*.67,.003)
      }
      // Distinct compression routes leave space for each operator tag.
      for(const a of [-1,1]){
        const edgeX=(lightKit?.108:packW*.47)*a;
        const shade=person===8?.7:plate?1.14:.83;
        if(plate){
          webbing([[a*.126,.046,z-.01],[a*.122,.088,z-.036],
            [a*.117,.176,z-.036],[a*.108,.226,z-.038],
            [a*.095,.281,z-.044],[a*.074,.324,z-.039],[a*.072,.345,z-.004],
            [a*.093,.365,packZ],[a*.136,.383,-.109]],.022,shade);
          buckle(a*.107,.245,z-.045,.033,.21*a);
          // Light-catching keeper tabs on the shingle row.
          for(let j=-1;j<=1;j++)box(a<0?hook:tape,j*.072+.021*a,.111,z-.113,.007,.015,.004,0,.04*j)
        }else if(marine){
          webbing([[a*.089,.037,z-.026],[a*.094,.093,z-.063],
            [a*.094,.217,z-.064],[a*.086,.267,z-.053],[a*.077,.322,z-.029],
            [a*.087,.342,z-.011],[a*.126,.377,-.127]],.022,.8);
          buckle(a*.094,.104,z-.067,.033,.01*a)
        }else if(person===0||person===4||person===5){
          const vol=person===0,dy=person===4?-.038:0;
          const shell=vol?.053:person===4?.05:.078;
          const x=edgeX*.76;
          webbing([[edgeX,.048,z+.009],[edgeX,.089,z-.019],
            [x,.175+dy,z-shell*.79],[x,.248+dy,z-shell],
            [x*.88,.292+dy,z-shell-.006],[x*.77,.33+dy,z-shell+.004],
            [x*.85,topY,z+.013],[a*.127,.379,-.126]],.021,shade);
          buckle(x,.258+dy,z-shell-.004,.033,a*.13)
        }else{
          webbing([[edgeX,.053,z+.018],[edgeX,.099,z-.015],
           [edgeX*.93,.164,z-.023],[edgeX*.94,.246,z-.018],
           [edgeX*.9,.31,z-.013],[edgeX*.86,topY,z+.014],
           [.118*a,.368,packZ],[.138*a,.395,-.09]],.018,shade);
          buckle(edgeX*.92,.212,z-.024,.029,-a*.03)
        }
      }
      // A folded zip wallet on the default carrier with a rescue loop,
      // restraint bands, coloured hooks and offset rubber latch.
      if(plate){
        panel(vest,-.17,.14,packZ-.069,.067,.14,.042,.085,-.13);
        for(const dy of [.095,.171])box(lining,-.17,dy,packZ-.09,.064,.019,.012,0,-.19);
        const red=0xb7663d;
        lineKit(red,.009,.009,-.185,.145,packZ-.104,-.194,.192,packZ-.099,
         -.184,.217,packZ-.088,-.157,.211,packZ-.09,-.152,.19,packZ-.103,-.164,.171,packZ-.105);
        lineKit(lining,.011,.009,-.158,.202,packZ-.087,-.163,.154,packZ-.112,-.17,.088,packZ-.104);
        for(let j=-1;j<=1;j++){
          const x=.072*j;
          box(dark,x,.19,z-.076,.053,.019,.019,-.15);
          box(steel,x,.191,z-.086,.035,.005,.004,0,.027*j);
          box(0x9e8060,x-.009,.199,z-.084,.02,.005,.005)
        }
        for(let j=-1;j<2;j++)box(web,j*.069,.061,z-.094,.053,.015,.01,.14);
      }
      // A pair of
      // emergency chem-light sleeves tucked under a retention strap.
      if(person===3||person===7||person===1||person===4){
          const a=person===4?1:-1,x=(packW*.485+.017)*a;
          for(let j=-1;j<=1;j+=2){
            pivot(x+.007*j,.138,packZ-.058,.054,0,-.141*a);
            skin(j===1?0xa29263:0x4a6b69,[[-.053,.011,.011],[.054,.011,.011],[.062,.015,.015]],6);
          }
          box(lining,x,.136,packZ-.059,.044,.039,.014,.072,.11*a,-.14*a);
          box(tape,x,.144,packZ-.069,.044,.007,.008,.072,.11*a)
      }
    }
    // Tensioned comms lead with its first eyelet anchored to the pack,
    // last to the collar. Mirror it with the chosen radio placement.
    if(!far&&radio){
      const side=person===4?-1:1,x=radioX;
      const pts=[];
      for(let j=0;j<9;j++){
        const t=j/8,m=Math.sin(t*Math.PI);
        pts.push(x+(.133*side-x)*t+side*.057*m,.266+.13*t-.017*m,
          packZ-.052+t*(-.098-packZ+.052)-.01*m)
      }
      lineKit(rubber,.008,.008,...pts);
      box(lining,x,.268,packZ-.047,.037,.023,.015);
      box(dark,x,.266,packZ-.058,.026,.021,.009);
      for(let j=0;j<2;j++)box(j?0x977451:0x73746d,x+.016*j-.007,.27,packZ-.064,.009,.004,.004);
    }
    // The upper webbing is pinned to the chest. The bottom of a pack
    // trails a hard turn and rebounds when the operator lands.
    for(let j=sk.length-4;j>=0&&(sk[j]===17||sk[j]===18);j-=4){
      if(sk[j]===18)continue;
      const i=j/4*3,hard=sat((pos[i+2]+.174)*14)*sat((pos[i+1]-.247)*10);
      if(hard>0){sk[j+1]=1;wt[j]=1-hard;wt[j+1]=hard}
    }
    // Anatomical surface in head space, with the eyes centred at y=0.
    // Each in-game head uses the matching photographic landmarks, including
    // the scale of the forehead, nose, mouth and jaw of that operator.
    bone=2;
    const faceKey=[
      [218,165,87,225,260,327,126,2.1],
      [635,157,94,219,252,310,90,-1],
      [1058,171,94,238,277,333,125,1],
      [218,601,89,656,695,748,501,-1.5],
      [648,578,88,641,680,753,522,-1.4],
      [1065,591,90,652,687,739,513,-1],
      [225,983,91,1043,1090,1156,864,0],
      [639,1005,99,1060,1102,1165,894,-2],
      [1051,980,99,1041,1087,1140,940,0]
    ][person];
    function projectFace(u,v){
      uv[uv.length-2]=u/1254;uv[uv.length-1]=1-v/1254
    }
    // Texture islands also follow the curved frame and layered textile mask.
    function detailed(u,v,gain=1){
      if(far)return;
      projectFace(u,v);
      const q=colors.length-3;
      colors[q]=colors[q+1]=colors[q+2]=gain
    }
    // Project a tightly trimmed textile swatch onto each ring of an accessory.
    // Reflect the swatch over the symmetry plane, keeping the profile UVs valid.
    function swatchRings(n,rows,cx,cy,rx,ry,gain=1){
      const offset=pos.length/3-n*rows;
      for(let j=0;j<n*rows;j++){
        const angle=TAU*((j%n)+.5)/n,idx=offset+j,t=Math.floor(j/n)/(rows-1);
        uv[idx*2]=(cx+rx*Math.sin(angle))/1254;
        uv[idx*2+1]=1-(cy+ry*(.92-1.84*t+.08*Math.cos(angle*3)))/1254;
        const tint=gain*(.85+.26*t+.09*Math.cos(angle*6+t*4));
        colors.fill(tint,idx*3,idx*3+3);
      }
    }
    // Both the facial chart and the hairline use this head profile. Reuse the
    // same cross-section at the temple to close the seam above the ear.
    const wide=[1.01,1,1,.976,1.03,.97,1.055,.961,1][person];
    let headProfile;
    if(far||person===2||person===8){
      const liner=person===2||person===8||person===7;
      loft(liner?ink:skinTone,0,0,0,[[-.116,.073,.101,.043,.73],[-.079,.139,.191,.013,.95],[-.037,.158,.194,.01],[.018,.174,.198,.002],[.058,.167,.18,-.006],[.112,.094,.112,-.011]],10,.88);
      if(!liner&&person!==1){
       if(person===0||person===4||person===6)loft(beard,0,0,0,[[-.122,.076,.089,.049],[-.104,.123,.153,.029],[-.072,.151,.176,.014],[-.048,.159,.165,.005]],10,.84);
       for(let j of [-1,1])box(0x352920,.031*j,.002,.097,.034,.007,.009,0,.25*j);
       pill(skinTone,0,-.034,.099,.028,.046,.038);
      }
    }else{
      // Separate rear and front charts keep the ears and scalp out of the photo.
      const shape=headProfile=[
        [-.121,.021,.043,.051],[-.116,.039,.061,.043],[-.106,.052,.073,.032],
        [-.095,.061,.085,.02],[-.081,.068,.092,.011],[-.073,.07,.092,.011],[-.068,.072,.092,.011],
        [-.063,.073,.093,.010],[-.057,.074,.093,.009],[-.051,.075,.095,.008],
        [-.047,.076,.095,.007],[-.043,.077,.095,.006],[-.039,.078,.095,.006],[-.032,.079,.095,.005],
        [-.026,.080,.095,.005],[-.019,.082,.095,.004],[-.012,.082,.094,.004],
        [-.008,.082,.093,.004],[-.005,.082,.093,.004],[-.002,.082,.093,.004],
        [.002,.082,.093,.004],[.005,.082,.093,.004],[.008,.082,.094,.004],
        [.012,.082,.096,.004],[.018,.083,.097,.003],[.026,.084,.098,.002],
        [.036,.085,.098,.001],[.054,.085,.097,-.001],[.067,.083,.095,-.002],
        [.086,.074,.086,-.005],[.102,.061,.071,-.006],[.115,.04,.051,-.009],[.122,.012,.02,-.011]];
      const [cx,cy,span,ny,ly,chin,forehead,slope]=faceKey;
      const mask=person===1||person===7,
        short=female?.965:person===4?1.055:1,bearded=person===0||person===4||person===6;
      const bell=(n,w)=>Math.exp(-(n*n)/(w*w));
      const n=36;
      pivot(0,0,0);
      for(const front of [true,false]){
        const count=front?n:10;
        for(let i=0;i<shape.length;i++){
          const [y,w,d,z]=shape[i],base=pos.length/3;
          for(let j=0;j<=count;j++){
            const theta=Math.PI*(j/count+(front?-.5:.5)),c=Math.cos(theta);
            const x=w*Math.sin(theta)*wide,ax=Math.abs(x);
            const nasal=bell(x,.011+.004*bell(y+.042,.012)),bridge=bell(y+.022,.032);
            const orbit=bell(ax-.031,.019),eye=orbit*bell(y,.009);
            const cheek=bell(ax-.043,.023)*bell(y+.023,.021);
            const lip=bell(x,.024)*bell(y+.069,.011);
            const brow=orbit*bell(y-.014,.009);
            const tip=bell(y+.041,.009)*(nasal*.015+.011*bell(ax-.012,.009));
            const philtrum=bell(ax-.005,.004)*bell(y+.056,.01);
            const browFold=orbit*bell(y-.006,.003),underEye=orbit*bell(y+.009,.004),
              muscle=bell(ax-.058,.019)*bell(y+.058,.022),
              mouth=bell(x,.021)*bell(y+.068,.0025),
              nasalWing=bell(ax-.012,.005)*bell(y+.044,.0042);
            const plane=front?(.0075*cheek-.0053*eye+.006*lip+.004*brow+.002*philtrum+
              (.015*nasal*bridge+tip+.002*nasalWing)*(female?.82:1)+.005*bell(x,.025)*bell(y+.101,.011)
              -.0012*browFold+.0013*underEye-.0019*mouth-.0032*muscle):0;
            const zz=z+Math.sign(c)*Math.pow(Math.abs(c),front?.73:1)*d+plane;
            swatch(front?0xffffff:y<-.055&&bearded?beard:y>.008?hair:skinTone);
            const Y=y*(y<0?short:1);
            // Recess the tear troughs and undercut chin without painting
            // permanent lights on the face. Moisture is local to eyes/lips.
            if(front){organic=255;gloss=.018+.32*eye+.108*lip+.055*nasalWing}
            const side=sat((Math.abs(theta)-.84)*1.36);
            add(x,Y,zz,front?(1.075-.24*side-.097*browFold-.076*muscle-.11*mouth-
              .12*bell(y+.049,.003)*nasal-.28*sat((-y-.097)*45)):.75);
            if(front){
              const sy= y>=0?Math.max(forehead,cy-y*span/.066):
                y>=-.042?cy+(ny-cy)*(-y/.042):y>=-.069?ny+(ly-ny)*((-y-.042)/.027):
                ly+(chin-ly)*((-y-.069)/.052);
              let u=x/(wide*.062),abs=Math.abs(u);
              // Keep the lateral temple and under-chin UVs inside the silhouette.
              // Below the ear, map an arc rather than projecting the
              // cheek across a single edge texel when seen in profile.
              const jaw=sat((-y-.044)*14),temple=sat((y-.032)*28),
                outer=.99-(bearded?.125:.192)*jaw-.09*temple-(person===5?.072:0),
                lateral=sat((Math.abs(theta)-.465)/1.106),ear=side*side;
              if(Math.abs(theta)>.465){
                const start=w*.448/.062;
                u=Math.sign(u)*(start+(outer-start)*lateral+.032*Math.sin(lateral*3.14159));
                if(!bearded)u*=1-.17*ear*jaw;
              }
              const chartX=cx+span*u,chartY=sy+slope*u;
              projectFace(chartX,chartY-ear*jaw*(bearded?33:47));
              if(person===6&&y>.028)projectFace(cx+span*u,cy-y*1060+slope*u);
              if(Math.abs(y)<.009&&ax<.051){
                const ratio=sat(1.6-Math.abs(y)*145)*sat((.024-Math.abs(ax-.031))/.009);
                const at=sk.length-4;
                sk[at]=16;sk[at+1]=2;wt[at]=ratio;wt[at+1]=1-ratio;
              }
            }
            if(!front&&person===6){
              organic=255;
              detailed(229+62*Math.sin(theta),912-Math.max(-.01,Y)*370,.51+.34*sat(7*Y));
            }
            if(i&&j){const a=base+j,b=a-count-1;idx.push(b-1,b,a-1,a-1,b,a)}
          }
        }
      }
      if(person===6){
        loft(skinTone,0,0,-.01,[[.114,.074,.087],[.12,.04,.046],[.123,.002,.002]],12);
        swatchRings(12,3,225,898,22,12,.71);
      }
      // Ear concha and hairline transition, visible in profile.
      for(let a of [-1,1]){
        pill(skinTone,a*.082,-.018,.006,.023,.062,.043,-.21,.14*a,.13*a,10);
        if(!mask)rod(bearded?beard:hair,a*.078,.024,.026,a*.076,-.031,.036,.008,.011)
      }
    }
    // The helmet cut, cap, beret, braids and masks are part of the animated
    // head, with their own silhouettes on both sides of the shoulder camera.
    bone=2;
    {
      const patrol=person===0,scout=person===1,assault=person===2,braided=person===3,
        veteran=person===4,desert=person===5,diver=person===6,hood=person===7,arctic=person===8,
        helmet=patrol||assault||desert||arctic,
        shell=patrol?0x545842:desert?0xb29c74:arctic?0xb6bfbb:0x242a30,
        band=patrol?0x363c33:desert?0x736243:arctic?0x718084:0x14171a,
        wrap=scout?0x8b785a:arctic?0xc3ccc9:hood?0x333839:0x24282b,
        hairBase=veteran?0x84827b:desert?0x352317:diver?0x201b17:0x211918;
      const sin=Math.sin,cos=Math.cos,exp=Math.exp;
      // Course-by-course contours allow a continuous front brim, raised ear
      // cutouts, recessed rear edge and folded cloth with no extra draw calls.
      function course(n,rows,paint,open=false){
        pivot(0,0,0);
        const stride=open?n+1:n;
        for(let i=0;i<rows;i++){
          const k=pos.length/3;
          for(let j=0;j<stride;j++){
            const a=TAU*j/n;
            paint(i,j/n,sin(a),cos(a),a);
            if(i&&j<n){
              const p=k+j,q=k+(j+1)%stride;
              idx.push(p-stride,q-stride,p,p,q-stride,q)
            }
          }
        }
      }
      function seam(c,points,w,d=w){
        for(let i=1;i<points.length;i++)rod(c,...points[i-1],...points[i],w,d,(i===1?2:0)|(i+1===points.length?1:0))
      }
      // Close-cropped scalp on Flint, narrow sideburns on Baron and swept
      // hair gathered into a knot on Vega. Varying hairline follows the ears.
      if(braided||veteran||desert||scout){
        // Taper into the scalp at the hairline.
        const cut=braided?.009:.007,rows=far?3:10;
        course(far?9:32,rows,(i,t,u,v,a)=>{
          const f=i/(rows-1),k=sin(f*1.57),
            temple=exp(-((Math.abs(u)-.79)**2)/.011)*Math.max(v,0),
            edge=.004+.068*v-.028*temple+.003*cos(a*5)-.002*sin(a*13)-.0035*cos(3*a),
            y=edge+(.122-edge)*k;
          swatch(hairBase);
          if(far){
            const r=Math.sqrt(Math.max(.001,1-(Math.max(0,y-.042)/(.125+cut-.042))**2));
            add(.092*u*r,y,-.009+.109*v*r,.74+.25*k);
            return;
          }
          let row=1;while(row<headProfile.length-1&&headProfile[row][0]<y)row++;
          const lo=headProfile[row-1],hi=headProfile[row],w=sat((y-lo[0])/(hi[0]-lo[0])),
            at=n=>lo[n]+(hi[n]-lo[n])*w,thickness=i?cut*(.94-.13*cos(a*11+f*4))*(1-.64*k*k):-.002,
            depth=Math.sign(v)*Math.pow(Math.abs(v),v>0?.73:1);
          add((at(1)*wide+thickness)*u,y+cut*k,at(3)+(at(2)+thickness)*depth,.86+random()*.19);
          if(braided)detailed(208+57*u,472-31*f,.54+.23*v+.13*sin(18*a+f*3));
          if(veteran)detailed(727+11*u,689-32*f,.75+.17*cos(a*13+f*7));
        });
        if(braided){
          pill(hairBase,0,.102,-.068,.134,.115,.13);
          pill(ink,0,.126,-.081,.118,.044,.093);
          pill(hairBase,0,.166,-.093,.15,.102,.137,0,0,.17,12);
          if(!far){
            // One textured, irregular knot, with braided ridges.
            course(33,10,(i,t,u,v,a)=>{
              const phi=(i/9-.5)*Math.PI,k=cos(phi),strand=sin(a*13+i*1.87)+.65*sin(a*7-i*.94),
                r=k*(1+.126*strand),s=sin(phi);
              swatch(hairBase);
              add(.091*u*r,.17+.068*s+.007*u*k,-.092+.09*v*r,.91);
              detailed(197+64*u,444-19*s,.77+.24*strand);
            });
            for(let a of [-1,1])seam(hairBase,[[a*.066,.039,.068],[a*.078,.012,.053],[a*.071,-.024,.059],[a*.076,-.042,.048]],.004)
          }
        }
        if(desert){
          pill(hairBase,0,-.03,-.102,.107,.098,.104);
          if(far)pill(hairBase,.016,-.124,-.117,.064,.175,.075,.26);
          else{
            soft(ink,.009,-.066,-.123,.075,.019,.062);
            for(let i=0;i<7;i++){
              const sign=i%2?1:-1,r=1-i*.064;
              pill(i%3?hairBase:0x4a3325,.011*sign+.004*i,-.082-i*.021,-.13+.002*i,.046*r,.058*r,.05*r,.12,-.18,sign*.68,7)
            }
            pill(rubber,.033,-.208,-.116,.037,.013,.039);
            pill(hairBase,.038,-.231,-.113,.03,.04,.028,.26,0,.22)
          }
        }
      }
      if(helmet){
        // Rubber edge, ballistic shell, crown and shroud, narrowing behind
        // the jaw. The lowest row slopes downward over the occipital bone.
        const rings=far?[[0,.114,.131],[.42,.12,.142],[.79,.09,.105],[1,.007,.008]]:
          [[0,.108,.125],[.013,.119,.139],[.084,.122,.141],[.098,.12,.14],[.14,.122,.141],[.36,.121,.139],[.52,.115,.133],[.71,.101,.119],[.86,.077,.09],[.96,.046,.053],[1,.007,.008]];
        course(far?10:24,rings.length,(i,t,u,v,a)=>{
          const [f,w,d]=rings[i],base=.009+.044*v+.016*u*u-.011*Math.abs(u*v),
            top=assault?.167:.157,wrinkle=.0012*cos(7*a+8*f);
          // A fitted cover over the rear shell follows the connected
          // face chart at the temples. Keep the hard lower rim exposed.
          const covered=!far&&i>2;
          swatch(covered?(assault?web:fabric):!far&&i<3?band:shell);
          add(u*(w+wrinkle),base+(top-base)*f,v*d-.012-f*.011,
            (!far&&i<2?.58:1)*(.95+.12*random())*(.89+.13*f));
          if(!far){
            const R=patrol?214:arctic?1056:assault?1057:1053;
            const topEdge=patrol||assault?7:arctic?841:423;
            const span=arctic?85:desert?84:assault?106:102;
            const V=topEdge+span*(1-f*.96);
            const broad=u*96*(.93-.47*f),rear=47+u*27;
            const U=R+((.5+.5*v)*broad+(.5-.5*v)*rear);
            const rearMix=sat((.25-v)*1.5);
            // Blend into a plain portion of the original crown, preserving
            // a continuous UV chart through the temple transition.
            detailed(U,V,(i<3?.64:1)*(.79+.17*random())*(.91+.12*f)*(1.-.08*rearMix));
          }
        });
        if(!far){
          if(desert){
            for(let a of [-1,1]){
              seam(0x302019,[[a*.069,.064,.077],[a*.074,.021,.062],[a*.066,-.016,.071],[a*.071,-.051,.06],[a*.064,-.083,.053]],.005);
              seam(0x462d22,[[a*.055,.056,.093],[a*.063,.033,.077],[a*.061,.013,.08]],.003)
            }
          }
          // Seam tapes, recessed side rail, cable guides and adjustment screws.
          for(const a of [-1,1]){
            const h=assault?.009:0;
            seam(band,[[.052*a,.08,.115],[.06*a,.123+h,.076],[.054*a,.148+h,.022],[.041*a,.156+h,-.036],[.037*a,.138+h,-.088],[.041*a,.102,-.129]],.013,.005);
            seam(shell,[[.104*a,.06,.057],[.124*a,.051,-.011],[.117*a,.04,-.067],[.095*a,-.002,-.105]],.015,.013);
            soft(band,.119*a,.056,-.009,.022,.032,.111,.106);
            box(ink,.131*a,.056,-.011,.005,.01,.089,.106);
            for(let j=-1;j<=1;j++)box(steel,.135*a,.056-j*.003,-.009+.032*j,.005,.012,.011);
            seam(band,[[.102*a,.073,.053],[.065*a,.075,.11],[.031*a,.081,.127]],.005);
            rod(band,.103*a,.021,.029,.074*a,-.055,.055,.015,.007);
            rod(band,.074*a,-.052,.055,.043*a,-.11,.069,.015,.006);
            box(rubber,a*.073,-.052,.056,.019,.016,.008,0,.54*a);
            box(steel,a*.073,-.051,.061,.012,.004,.004,0,.54*a)
          }
          // The snug elastic cover band dips behind the ears and
          // catches the dark silhouette of the rear counterweight.
          course(22,4,(j,t,u,v,a)=>{
            const lift=[0,.005,.022,.025][j],r=(j===1||j===2?.004:.001);
            swatch(j===0?lining:assault?rubber:vest);
            add(u*(.122+r),.059+.024*v+.004*cos(a*3)+lift,v*(.142+r)-.015,[.56,.84,1.11,.74][j])
          });
          for(const a of [-1,1]){
            seam(assault?steel:kitSeam,[[a*.087,.077,-.117],[a*.059,.092,-.132],[a*.016,.1,-.132]],.005);
            seam(band,[[a*.016,.101,-.131],[a*.044,.119,-.113],[a*.059,.133,-.085]],.005)
          }
          // Low profile helmet counterweight, elastic retainers and IR tabs.
          soft(band,0,.032,-.149,.131,.056,.02,.18);
          if(patrol||arctic){
            soft(vest,0,.15,-.06,.068,.022,.071,.32);
            box(rubber,0,.163,-.064,.046,.013,.046,.32);
            box(arctic?0xc69962:0xae9974,0,.17,-.06,.027,.006,.012,.32)
          }
          soft(assault?dark:shell,0,.032,-.163,.109,.044,.017,.18);
          for(const a of [-1,1]){
            box(band,.037*a,.032,-.173,.012,.049,.007,.18);
            box(assault?0x925443:0x979786,.013*a,.032,-.172,.017,.009,.003,.18);
            // Rear retention tapes descend around the occipital rim.
            seam(band,[[.037*a,.14,-.086],[.042*a,.114,-.116],[.047*a,.086,-.137],[.056*a,.054,-.151]],.012,.005);
            seam(rubber,[[.09*a,.01,-.107],[.066*a,-.005,-.132],[.035*a,-.016,-.146],[0,-.019,-.15]],.009,.007);
            box(steel,.055*a,.034,-.163,.007,.009,.009,.18);
            seam(band,[[.116*a,.067,-.042],[.091*a,.067,-.104],[.061*a,.051,-.145],[.045*a,.05,-.173]],.006);
          }
          // Shock cord under a padded rear battery flap. Its two hinges
          // and stitched shell seam follow the helmet arc in profile.
          const welt=arctic?0xb7b9ac:patrol?0x84795b:0x636869;
          for(const a of [-1,1]){
            seam(welt,[[a*.017,.131,-.101],[a*.045,.11,-.125],[a*.059,.085,-.138],
              [a*.072,.067,-.141],[a*.105,.063,-.094]],.004,.003);
            seam(assault?rubber:vest,[[a*.024,.15,-.084],[a*.027,.123,-.121],
              [a*.028,.092,-.139],[a*.031,.073,-.153],[a*.024,.055,-.164]],.012,.005);
            soft(assault?steel:vest,.082*a,.033,-.122,.036,.039,.028,.13,.65*-a);
            tube(ink,.079*a,.033,-.14,.008,.006,7);
            tube(welt,.079*a,.033,-.144,.004,.003,6);
            box(assault?steel:web,a*.041,.059,-.162,.015,.013,.012,.34);
            box(welt,a*.041,.059,-.17,.012,.005,.005,.34)
          }
          soft(lining,0,.075,-.146,.052,.027,.017,.3);
          box(welt,0,.076,-.156,.033,.007,.004,.31);
          if(assault){
            seam(ink,[[.038,.057,-.165],[.056,.087,-.136],[.043,.124,-.101],[.021,.154,-.064],[0,.17,-.027]],.006);
            soft(rubber,0,.163,-.037,.045,.018,.069,.24);
            box(steel,0,.174,-.044,.032,.009,.022,.24)
          }
          soft(rubber,0,.09,.119,.076,.079,.022,-.38);
          soft(band,0,.093,.129,.062,.064,.015,-.38);
          box(ink,0,.09,.14,.035,.046,.006,-.38);
          box(steel,0,.085,.145,.024,.011,.003,-.38);
          for(let a of [-1,1])tube(edge,.025*a,.073,.146,.003,.004,6);
        }
        if(assault){
          soft(ink,0,.125,.14,.086,.039,.043,-.18);
          for(const a of [-1,1]){
            tube(ink,.036*a,.155,.12,.029,.115,12);
            if(!far){
              tube(steel,.036*a,.155,.098,.03,.021,12);
              tube(dark,.036*a,.155,.143,.033,.018,12);
              tube(rubber,.036*a,.155,.168,.032,.025,12);
              tube(0x22444c,.036*a,.155,.182,.022,.003,12);
              tube(0x19252a,.036*a,.155,.185,.017,.002,12);
              tube(0x7cb6be,.036*a+.007,.162,.187,.004,.002)
            }
          }
        }
      }
      if(scout){
        loft(0x978364,0,0,0,[[.006,.194,.222,-.017,.63],[.035,.209,.241,-.009],[.066,.209,.246,-.011],[.103,.173,.199,-.017],[.126,.114,.143,-.018],[.136,.031,.049,-.022]],18,.91,.25);
        if(!far)swatchRings(18,6,622,45,54,23,.9);
        // The bill curves around the brow and tapers toward its outer tips.
        for(const side of [-1,1])course(far?7:18,2,(i,t)=>{
          const k=(t*2-1)*side,r=k*k;
          swatch(side<0?0x746143:0x544b38);
          add(k*(.087-.004*i),.052-r*.026+.003*side-i*.007,.057-r*.041+i*(.128-r*.07),side>0?.67:.93)
        },true);
        if(!far){
          soft(0x66553c,0,.073,.111,.078,.043,.008,-.43);
          box(0x99805b,0,.075,.117,.042,.006,.003,-.43);
          box(0x99805b,.013,.081,.115,.005,.02,.003,-.43);
          pill(0x746544,0,.136,-.023,.023,.012,.023);
          for(let a of [-1,1])seam(0x675439,[[0,.138,-.023],[.049*a,.124,.018],[.064*a,.098,.059],[.072*a,.046,.084]],.003);
          soft(0x5b503b,0,.023,-.13,.081,.018,.007);
          box(steel,.021,.023,-.135,.016,.017,.004)
        }
      }
      if(veteran){
        // Soft wool falls to the left of the leather sweatband.
        loft(0x211c1b,0,0,0,[[.025,.189,.23,-.007],[.04,.211,.249,-.01],[.05,.212,.246,-.009]],18,.94);
        pivot(0,.065,-.003,.07,.01,.27);
        skin(0x651c24,[[-.031,.176,.20,-.008,.55,-.024],[-.021,.241,.248,-.011,.69,-.024],[-.002,.265,.253,-.013,.99,-.026],[.024,.261,.255,-.011,1.05,-.021],[.058,.207,.212,-.013,.96,-.014],[.077,.15,.147,-.014,1.15,-.006],[.085,.07,.048,-.024,1.04,.012]],22,.91,.17);
        if(!far){
          swatchRings(22,7,658,465,48,25,1.07);
          for(let a of [-1,1]){
            pill(skinTone,.089*a,-.017,-.008,.025,.064,.04,-.13,a*.16,.1*a);
            pill(skinShadow,.099*a,-.013,-.007,.009,.044,.028,-.13,a*.16,.1*a)
          }
          tube(0x331a19,.042,.08,.104,.024,.009,12);
          tube(0xa9884c,.042,.08,.111,.018,.007,10);
          tube(0x3d3729,.042,.08,.116,.014,.006,10);
          for(let a of [-1,1])rod(0xcfb476,.042,.091,.121,.042+a*.009,.074,.121,.004)
        }
      }
      if(hood){
        // Hood hugs the crown and opens around the eyes before folding into
        // the shoulders. The dark inner piping follows the aperture.
        const folds=[[-.185,.172,.16,-.026,.66],[-.145,.13,.137,-.015,.96],[-.133,.142,.14,-.022,.79],
          [-.096,.107,.133,-.022,.97],[-.022,.113,.141,-.022,.88],[.04,.126,.149,-.019,.85],
          [.075,.121,.151,-.011,.97],[.102,.116,.141,-.01,1],[.129,.097,.108,-.02,.94],[.151,.065,.072,-.017,1],[.162,.003,.005,-.018,.98]];
        const line=[[],[]];
        const N=far?10:24;
        course(N,folds.length,(i,t)=>{
          const [y,w,d,z,l]=folds[i],gap=[.69,.68,.63,.53,.65,.7,.24,.035,.001,.001,.001][i],
            a=gap+t*(TAU-2*gap),crease=.0043*cos(11*a+y*23),
            X=sin(a)*(w+crease),Y=y+.007*cos(5*a+12*y),Z=z+(d+crease)*cos(a)+.026*(Math.abs(t-.5)**5)*32;
          swatch(0x323736);add(X,Y,Z,l*(.89+crease*28+random()*.16));
          if(!far)detailed(637+78*sin(2*a),1161-10*i+4*cos(a*8),l*(1.12+crease*37));
          if(i<8&&(t===0||t===1))line[+t].push([X,Y,Z])
        },true);
        if(!far)for(const l of line)seam(ink,l,.013,.015)
      }
      if(scout||hood||arctic||assault){
        const fold=[[-.16,.099,.092,-.012,.65],[-.143,.108,.113,-.002,.82],[-.125,.092,.118,.011,.96],
          [-.113,.094,.117,.008,.76],[-.09,.091,.114,.009,.96],[-.082,.09,.109,.01,.71],
          [-.064,.092,.115,.01,1],[-.048,.095,.112,.009,.77],[-.033,.094,.115,.009,1],
          [-.022,.091,.112,.009,.86],[-.015,.089,.109,.008,.99]];
        const rows=far?[fold[0],fold[2],fold[6],fold[10]]:fold;
        course(far?10:28,rows.length,(i,t,u,v,a)=>{
          const [y,w,d,z,l]=rows[i],front=Math.max(v,0),nose=exp(-((y+.04)**2)/.00086)*front**9,
            wrinkle=.0026*sin(u*10-y*45)+.0014*cos(a*9+28*y),rim=i===rows.length-1,
            edge=rim?.011*front**16-.005*exp(-((Math.abs(u)-.38)**2)/.034)*front:0;
          swatch(rim&&arctic?0xa3b1ad:rim&&scout?0x705939:rim?dark:wrap);
          add(u*(w+wrinkle),y+edge+(rim?.001:.008)*sin(u*4+23*y)+(arctic?.014:0)*front**2,z+v*(d+wrinkle)+(arctic?.006:.014)*nose,
            l*(.96+.14*random()+wrinkle*31));
          if(!far&&(scout||arctic||hood)){
            const r=sat((-y-.015)/.145),side=Math.min(1,Math.abs(u));
            const atlasY=scout?199+31*side+123*r:hood?1049+9*side+119*r:1076+7*side+105*r;
            detailed((scout?635:hood?638:1056)+u*(scout?94:80),atlasY,(.89+.1*v)*(.8+.2*l+wrinkle*21)*(arctic?.79:1))
          }
        });
        if(assault){
          loft(0x181b1c,0,0,0,[[-.133,.085,.061,.084],[-.109,.136,.088,.092],[-.058,.149,.085,.102],[-.03,.099,.061,.113],[-.011,.041,.044,.11]],14,.67,.12);
          loft(dark,0,0,0,[[-.124,.026,.024,.105],[-.102,.04,.028,.126],[-.055,.053,.035,.14],[-.039,.038,.028,.139],[-.024,.022,.018,.138]],8,.77);
          if(!far){
            for(let j=-1;j<=1;j++)rod(ink,.011*j,-.053,.158,.007*j,-.098,.144,.003,.004);
            tube(steel,0,-.034,.157,.007,.004,8);
            for(let a of [-1,1]){
              soft(dark,a*.059,-.075,.123,.048,.06,.048,.09,.58*a,-.35*a);
              for(let j=0;j<4;j++)box(ink,a*.073,-.061-j*.009,.144,.022,.005,.005,0,.65*a);
              seam(steel,[[.012*a,-.031,.142],[.043*a,-.051,.141],[.047*a,-.098,.133]],.005)
            }
          }
        }
      }
      if(assault||arctic){
        // Balaclava liner fills the narrow seam above the goggles.
        loft(arctic?0x606766:ink,0,0,0,[[.009,.195,.223,.003],[.035,.211,.231,.001],[.059,.205,.235,-.006]],18,.88);
      }
      if(arctic&&!far){
        // Recessed flexible gasket seals the nose cutout against the scarf.
        loft(0x7b858b,0,-.022,.107,[[-.021,.079,.035],[-.014,.112,.046],[.016,.125,.04]],12,.78)
      }
      if(assault||diver||arctic){
        // Fitted wraparound lens. Amber or cold mirror tint with a dark
        // reflected horizon and highlights curving around the temples.
        const levels=far?[0,.24,.68,1]:[0,.055,.11,.16,.25,.4,.49,.52,.59,.72,.84,.89,.95,1],
          albedo=diver?[0x080b0f,0x162028,0x415564]:arctic?[0x123051,0x327690,0xa5ddee]:[0x23180d,0x724215,0xe99132];
        course(far?10:28,levels.length,(i,t)=>{
          const q=levels[i],k=t*2-1,h=Math.abs(k),a=k*1.17,v=cos(a),
            w=diver?.100:.116,d=diver?.107:.132,
            y0=(diver?-.023:arctic?-.038:-.034)+.024*exp(-h*h*65)+.025*h*h,
            y1=(diver?.023:.047)-.008*h*h,
            frame=q<=.11||q>=.89||h>.907,
            lip=q===.055||q===.95||h>.915?.0045:0,
            b=q<.5?.78+.59*q:q<.56?.72:1;
          swatch(frame?(arctic?0x828e94:ink):q<.49?albedo[0]:q<.72?albedo[1]:albedo[2]);
          gloss=frame?.34:.97;
          add(w*sin(a),y0+(y1-y0)*q,d*v+.007+(frame?lip:.004*sin(q*3.14))+.0015*exp(-h*h*33),b*(.74+.26*v)*(1+.082*cos(11*a)));
          if(!far){
            const arch=exp(-h*h*49),qr=sat((q-.095)/.81);
            const xl=diver?224:arctic?1051:1058;
            const top=diver?959+3*h:arctic?945+6*h:144+4*h;
            const bottom=diver?1001-17*arch:arctic?1016-37*exp(-h*h*12):205-28*arch;
            detailed(xl+(diver?93:97)*k,bottom*(1-qr)+top*qr,(frame?.32:1.21)*(.7+.3*v))
          }
        },true);
        if(!far){
          for(const a of [-1,1]){
            rod(ink,.085*a,.011,.077,.094*a,.014,-.039,.013,diver?.009:.025);
            rod(steel,.087*a,.01,.059,.096*a,.011,.021,.005);
            if(!diver)box(0x9b9992,.101*a,.008,.075,.014,.016,.01,0,1.04*a)
          }
        }
      }
      if(!hood&&!veteran){
        const pad=arctic?0x718083:desert||scout?0x594f3d:patrol||veteran?0x3b4438:0x25292c;
        // Low-profile ear seals, comms cups, hinged mount and cable.
        for(const a of [-1,1]){
          pill(rubber,a*.099,-.012,-.013,.048,.117,.089,-.09,0,.06*a,10);
          if(far)continue;
          pill(pad,a*.113,-.009,-.012,.056,.101,.082,-.09,0,.06*a,12);
          seam(rubber,[[.095*a,-.036,-.044],[.088*a,-.05,-.076],[.082*a,-.083,-.082],[.069*a,-.099,-.077],[.064*a,-.091,-.074],[.074*a,-.073,-.065]],.005);
          soft(band,a*.138,-.011,-.013,.012,.055,.049,-.07);
          rod(steel,.132*a,.014,.009,.127*a,.05,-.003,.007);
          rod(steel,.132*a,.008,-.037,.127*a,.05,-.003,.007);
          box(ink,a*.145,-.003,-.016,.004,.027,.038,-.09);
          for(let j=-1;j<=1;j++)box(pad,a*.148,-.003-j*.006,-.016,.003,.003,.029);
          if(!helmet){
            // Cable following the nape between headset pads.
            seam(rubber,[[a*.111,-.019,-.04],[a*.097,-.039,-.071],[a*.066,-.057,-.095],[a*.025,-.064,-.101],[0,-.062,-.102]],.007);
            const padTop=(diver?.125:braided?.137:.14);
            seam(ink,[[.127*a,.045,-.006],[.109*a,.089,-.021],[.073*a,padTop-.021,-.025],[.038*a,padTop-.005,-.026],[0,padTop,-.026]],.013,.025);
            box(steel,.119*a,.065,-.014,.013,.026,.017,-.14,.23,-.33*a)
          }
        }
        if(!far&&!arctic&&!assault){
          const z=scout?.135:.118;
          seam(ink,[[.127,-.036,.012],[.112,-.049,.066],[.083,-.074,z-.008],[.055,-.082,z]],.006);
          pill(rubber,.048,-.082,z,.046,.02,.021,0,.26,-.02)
        }
      }
    }
    // Layered articulated clothing. Geometry for the elbow extends behind
    // the forearm pivot and the top of each gaiter wraps the ankle.
    for(let i=0;i<2;i++){
      const a=i?1:-1,arm=girth*(lightKit?.94:1),leg=female?.95:winter?1.075:1;
      const forearmShell=plate||marine,rolled=person===3||person===4;
      bone=3+i*2;
      tailoring(fabric,[[-.339,.099,.105,0,.68],[-.293,.133,.134,0,.75],[-.269,.146,.139],[-.253,.128,.127,.002,.69],[-.244,.14,.131,.001],[-.21,.134,.143,.003,.89],[-.177,.15,.155,.003],[-.142,.141,.149,0,.83],[-.116,.144,.154],[-.068,.147,.16],[-.034,.152,.163],[.003,.147,.151],[.039,.121,.126],[.061,.086,.098],[.073,.048,.051]],arm,.98,.89,14);
      // Curved shoulder seam and articulated underarm overlay.
      if(!far){
        const depth=arm*.069;
        for(const sign of [-1,1]){
          const x=a*arm;
          lineKit(lining,.005,.006,.023*x,.047,sign*.039*arm,.031*x,.03,sign*.055*arm,.033*x,-.003,sign*depth,.033*x,-.06,sign*.078*arm,.029*x,-.121,sign*.076*arm,.033*x,-.157,sign*.067*arm);
          lineKit(kitSeam,.002,.003,.034*x,.03,sign*.055*arm,.037*x,-.002,sign*(depth+.001),.037*x,-.062,sign*.078*arm);
        }
        if(!rolled&&!plate){
          pivot(0,-.177,.002,.1,.07,-.09*a);
          skin(web,[[-.012,.153*arm,.153*arm,0,.66],[-.008,.156*arm,.157*arm],[.01,.154*arm,.159*arm],[.014,.152*arm,.153*arm,0,.69]],12,.97,.14)
        }
      }
      if(!far){
        // Raised double-layer shoulder yoke, tapered into the upper sleeve.
        // Its front and rear edges track the round deltoid during movement.
        pivot(0,-.057,.002,.021,.04,-.105*a);
        skin(plate||winter?vest:web,[[-.039,.143*arm,.158*arm,0,.54],
          [-.03,.156*arm,.17*arm,0,.74],[-.017,.158*arm,.171*arm,0,.99],
          [.012,.157*arm,.17*arm,0,.92],[.021,.145*arm,.153*arm,0,.58]],10,.96,.21)
      }
      if(plate||winter){
        if(far)box(plate?dark:vest,a*.055,-.039,-.003,.077,.145,.15,-.033,0,-a*.231);
        else pivot(a*.055,-.039,-.003,-.033,0,-a*.231);
        if(!far)skin(plate?dark:vest,[[-.087,.045,.123,0,.56],[-.065,.073,.149],[.004,.086,.17],
          [.039,.078,.157],[.075,.057,.111],[.09,.036,.079]],10,.7,.11);
        if(!far)panel(plate?steel:fabric,a*.08,-.036,-.003,.039,.117,.112,-.054,0,-a*.23);
      }else panel(vest,a*.066*arm,-.09,-.003,.044,.129,.123,-.08,0,-a*.072);
      // The small squad patch sits on a dark backing, with a stitched chevron.
      const patch=plate||winter?.094:.083*arm;
      if(!far){
        panel(web,a*(patch-.018),-.093,-.006,.037,.104,.102,-.036,0,-a*.045);
        rod(lining,a*(patch-.008),-.029,-.055,a*(patch-.008),-.034,.046,.005,.006);
      }
      box(lining,a*patch,-.09,-.007,.015,.075,.08,-.036);
      box(stripe,a*(patch+.008),-.09,-.007,.008,.047,.058,-.036);
      if(!far){
        for(let j=-1;j<=1;j+=2)rod(lining,a*(patch+.013),-.073,-.007,a*(patch+.013),-.095,-.007+j*.021,.005,.008);
        box(lining,a*.075*arm,-.142,.001,.035,.018,.092,-.061);
        box(web,a*.089*arm,-.144,.001,.013,.018,.094,-.061);
        box(kitSeam,a*.095*arm,-.143,.017,.006,.011,.039,-.061);
        // Folded piping and pen sleeve on the rear face of the upper arm.
        const shell=plate||winter,dx=(shell?.067:.049)*a,base=shell?-.087:-.075;
        panel(lining,dx,-.062,base+.006,.064,.106,.023,-.113,-a*.39,-.14*a);
        for(let k=-1;k<=1;k++){
          const z=base+.006*k;
          box(k?vest:web,dx+.015*a*k,-.058,z-.007,.011,.081,.009,-.124,-a*.41,-a*.114);
          box(k===0?kitSeam:steel,dx+.014*a*k,-.028,z-.014,.009,.014,.006,-.124,-a*.41,-a*.114)
        }
        lineKit(lining,.018,.011,a*.016,-.063,base+.002,a*.029,-.068,base-.011,
          a*.056,-.072,base-.013,a*.079,-.078,base+.001);
        rod(kitSeam,dx-.015,-.069,base-.02,dx+.015,-.073,base-.02,.005,.004);
        box(web,a*.042,-.103,base-.003,.052,.018,.012,-.093,-a*.24,-.14*a);
        lineKit(lining,.004,.004,a*.067*arm,-.055,-.059,a*.051*arm,-.096,-.067,a*.045*arm,-.159,-.067,a*.051*arm,-.194,-.059);
      }
      if(rolled)loft(web,0,-.246,0,[[-.034,.145*arm,.15*arm,0,.51],[-.025,.168*arm,.172*arm],[-.014,.16*arm,.161*arm,0,.74],[.011,.169*arm,.17*arm],[.022,.157*arm,.164*arm]],10,.92);
      bone++;
      tailoring(rolled?lining:fabric,[[-.306,.079,.085,0,.62],[-.262,.089,.091],[-.248,.108,.112],[-.231,.093,.1,0,.68],[-.215,.115,.116],[-.178,.108,.103,0,.81],[-.153,.115,.113],[-.101,.126,.13],[-.077,.137,.142],[-.051,.121,.127,.003,.68],[-.035,.147,.138],[-.009,.132,.14],[.026,.126,.124],[.048,.099,.091]],arm,.95,rolled?.36:1);
      panel(forearmShell?dark:vest,a*.044,-.014,-.03,.057,.111,.075,.088,-a*.26,a*.12);
      loft(rubber,0,-.284,0,[[-.026,.087,.092],[-.015,.103,.104],[.022,.105,.109]],10,.92);
      if(!far){
        if(i){
          panel(ink,a*.048,-.263,0,.026,.046,.057);
          box(steel,a*.061,-.263,0,.007,.033,.039);
          box(0x243739,a*.066,-.263,0,.005,.023,.033);
        }else box(web,a*.043,-.286,0,.013,.026,.044);
        if(forearmShell||i===1&&person===1){
          panel(vest,a*.055,-.133,-.004,.038,.151,.088,.04,-a*.03,-a*.082);
          for(let j=0;j<3;j++)box(rubber,a*.073,-.173+j*.039,-.004,.01,.018,.058,.047,0,-a*.08);
        }
      }
      bone=7+i*3;
      tailoring(fabric,[[-.451,.124,.119],[-.404,.14,.145],[-.387,.148,.16],[-.376,.135,.152,0,.72],[-.354,.156,.172],[-.338,.144,.147,.001,.6],[-.325,.173,.178],[-.301,.16,.155,0,.81],[-.236,.163,.171],[-.184,.171,.19,-.004],[-.112,.187,.205,-.012],[0,.196,.22,-.013,.75],[.039,.15,.157,0,.63]],leg,.93,.81);
      // Cargo pockets are stitched onto the curved outside thigh.
      if(far)panel(web,a*.081*leg,-.19,-.006,.044,.132,.122,-.095,0,-a*.04);
      else{
        pivot(a*.079*leg,-.186,-.013,-.067,.135*a,-a*.042);
        skin(fabric,[[-.077,.023,.099,0,.56],[-.067,.042,.127,0,.86],
          [-.041,.058,.148,-.004],[.012,.043,.144,-.003,.83],
          [.042,.051,.138,.001],[.067,.034,.134,0,.72]],10,.51,.21);
      }
      if(!far){
        panel(web,a*.099*leg,-.145,-.009,.026,.049,.134,-.096,.107*a,-a*.062);
        box(lining,a*.112*leg,-.17,-.011,.012,.038,.019,0,.085*a);
        box(steel,a*.12*leg,-.179,-.011,.006,.01,.011,0,.085*a);
        lineKit(vest,.015,.012,.099*a*leg,-.171,-.011,.111*a*leg,-.205,-.017,.098*a*leg,-.238,-.018);
        lineKit(kitSeam,.004,.005,.095*a*leg,-.124,-.06,.107*a*leg,-.139,-.066,.102*a*leg,-.161,-.067);
        lineKit(lining,.005,.005,a*.056,-.331,-.061,a*.069,-.193,-.069,a*.078,-.077,-.064);
      }
      if(i===0&&!lightKit){
        panel(lining,-.087,-.155,-.016,.037,.169,.106,-.058);
        panel(ink,-.119,-.192,0,.051,.171,.094,-.07);
        if(far)box(rubber,-.118,-.088,-.035,.041,.076,.078,-.28);
        else{
          // Tilt the grip back behind the belt. Rounded heel, retention
          // hood and web straps close the gap to the leg at a rear angle.
          pivot(-.118,-.104,-.035,-.53);
          skin(rubber,[[-.056,.04,.057,0,.56],[-.039,.052,.075],[.021,.044,.062],
            [.047,.041,.059],[.051,.046,.065],[.06,.044,.058]],8,.45,.12);
          box(dark,-.118,-.05,-.065,.046,.011,.058,-.53);
          box(steel,-.118,-.044,-.065,.029,.004,.032,-.53);
          lineKit(vest,.023,.012,-.084,-.111,.018,-.146,-.11,.018,-.149,-.153,-.002);
          box(steel,-.152,-.145,-.004,.005,.012,.012);
          box(web,-.145,-.202,0,.014,.032,.094,-.05);
          box(lining,-.145,-.239,0,.012,.021,.087,-.05)
        }
        if(!far){
          loft(lining,0,-.261,0,[[-.015,.181,.184],[.015,.187,.188]],10,.91);
          loft(vest,0,-.129,-.007,[[-.013,.199,.213],[.013,.199,.211]],10,.93);
        }
      }
      bone++;
      tailoring(fabric,[[-.373,.11,.121],[-.342,.117,.145,0,.64],[-.322,.142,.152],[-.298,.118,.124,0,.58],[-.275,.14,.142],[-.264,.121,.139,0,.72],[-.238,.132,.151,-.004],[-.172,.139,.168,-.013],[-.138,.144,.165,-.007],[-.089,.15,.151],[-.057,.13,.148,0,.72],[-.023,.147,.158],[.008,.15,.169],[.052,.12,.117]],leg,.98,.84);
      if(!lightKit){
        panel(lining,0,-.007,.069,.135,.171,.051,.074);
        panel(vest,0,-.009,.089,.106,.128,.041,.088);
        if(!far){
          loft(vest,0,-.102,0,[[-.014,.154,.18],[.015,.158,.175]],10,.98);
          for(let k=0;k<3;k++)box(dark,0,-.039+k*.028,.109,.069,.007,.006);
        }
      }else if(!far)panel(vest,0,-.017,.069,.126,.151,.024,.082);
      if(winter)loft(web,0,-.269,0,[[ -.082,.132,.142],[-.034,.143,.155],[.056,.14,.165,-.008],[.077,.149,.174,-.013]],10,.9);
      bone++;
      const leather=person===1||person===5?0x705c43:person===4?0x4c3729:dark;
      loft(leather,0,0,0,[[-.08,.134,.283,.049,.63],[-.053,.14,.288,.05],[-.025,.138,.269,.043],[.002,.129,.21,.024],[.021,.121,.156],[.068,.126,.144],[.109,.135,.147],[.121,.13,.141]],12,.78,.16);
      loft(ink,0,0,.052,[[-.105,.136,.283,0,.38],[-.09,.146,.294],[-.074,.145,.298],[-.063,.142,.29]],12,.58,.08);
      if(!far){
        panel(rubber,0,-.046,.144,.14,.059,.111,.087);
        panel(rubber,0,-.013,-.06,.114,.115,.036,.12);
        lineKit(web,.018,.009,0,.021,-.078,0,.098,-.077,0,.135,-.085,0,.12,-.061);
        for(const s of [-1,1]){
          lineKit(lining,.01,.011,0,-.032,-.085,s*.044,-.017,-.079,s*.063,.019,-.037);
          box(rubber,s*.042,-.087,-.085,.039,.024,.016,0,-s*.33);
        }
        for(let j=0;j<4;j++){
          const z=.112-j*.012;
          rod(lining,-.037,.002+j*.019,z,.037,.014+j*.019,z-.008,.007,.008);
          rod(web,.037,.002+j*.019,z,-.037,.014+j*.019,z-.008,.007,.008);
        }
        for(let j=0;j<5;j++)box(rubber,0,-.1,-.057+.054*j,.127,.012,.036);
        box(web,.061*a,.057,-.012,.009,.019,.107,-.13);
      }
    }
    // Receiver and stock share the sight line with the muzzle locator.
    // Octagonal cross sections catch narrow edge highlights under the sun.
    function receiver(c,rows){
      pivot(0,0,0,Math.PI/2);
      skin(c,rows,8,.49,.082);
    }
    bone=13;
    if(weapon===3){
      soft(ink,0,-.02,.09,.058,.076,.17,-.18);
      soft(rubber,0,-.032,.013,.069,.139,.038);
      if(far)soft(steel,0,.002,.236,.069,.092,.218);
      else{
        receiver(steel,[[.131,.043,.059],[.143,.065,.083],[.174,.07,.096],[.299,.07,.095],[.336,.065,.076],[.35,.054,.065]]);
        box(ink,.033,.012,.25,.008,.033,.104);
        box(steel,.038,.013,.229,.006,.027,.056);
        box(dark,0,.043,.547,.015,.007,.474);
        for(let i=0;i<6;i++)box(ink,0,.033,.35+.076*i,.013,.019,.013);
        tube(ink,0,.008,.824,.022,.027,10);
        tube(steel,0,-.031,.778,.019,.033,10);
      }
      box(rubber,0,-.069,.214,.043,.109,.053,.22);
      tube(steel,0,.008,.567,.021,.527);
      tube(dark,0,-.031,.542,.019,.474);
      tube(ink,0,.008,.838,.014,.004);
      box(ink,0,.057,.229,.042,.021,.196);
      box(ink,0,.033,.782,.014,.029,.017);
      box(stripe,0,.05,.782,.008,.007,.013);
      for(const z of [.37,.72])box(dark,0,-.013,z,.045,.076,.022);
      bone=15;
      soft(0x65452f,0,-.024,.474,.076,.062,.172);
      if(!far)for(let j=0;j<9;j++)box(0x35271d,0,-.029,.408+.017*j,.079,.058,.007);
      bone=13;
      if(!far){
        // Grooved receiver spine, brass extractor and a blued barrel band.
        for(let a of [-1,1]){
          box(dark,a*.032,.009,.182,.009,.038,.079);
          box(steel,a*.037,.013,.18,.003,.011,.052);
          box(ink,a*.036,-.018,.305,.005,.011,.021)
        }
        tube(dark,0,.008,.722,.024,.019,10);
        tube(steel,0,.008,.794,.023,.007,10);
        // Ghost-ring rear sight, checkered heel and underslung guard.
        tube(steel,0,.084,.165,.021,.019,8);
        tube(ink,0,.084,.154,.013,.004,8);
        box(rubber,0,-.074,.262,.019,.012,.071);
        rod(ink,0,-.073,.291,0,-.038,.306,.017,.013);
        for(let j=0;j<4;j++)box(dark,0,-.074+j*.027,-.006,.053,.009,.007);
        for(let j=0;j<4;j++){
          const z=.183+.032*j;
          box(0x8d2e24,-.044,.005,z,.023,.062,.021);
          box(0xad853f,-.044,.031,z,.024,.011,.022);
        }
        box(ink,-.042,.007,.233,.025,.019,.139);
      }
    }else{
    if(far){
      soft(ink,0,0,.101,.057,.081,.18);
      soft(oxide,0,0,.24,.075,.104,.214);
      box(ink,0,.018,.383,.066,.058,weapon===2?.302:.384);
      soft(oxide,0,0,weapon===2?.417:.45,.079,.087,weapon===2?.178:.246);
    }else{
      tube(ink,0,.009,.113,.021,.17);
      receiver(oxide,[[.017,.051,.076],[.025,.064,.081],[.083,.062,.077],[.127,.047,.05],[.139,.049,.049]]);
      rod(ink,0,-.067,.022,0,-.016,.132,.024,.034);
      receiver(oxide,[[.148,.048,.063],[.165,.074,.092],[.218,.077,.099],[.288,.074,.108],[.34,.071,.106],[.349,.059,.084]]);
      const tip=weapon===2?.497:.57;
      receiver(oxide,[[.333,.065,.078],[.355,.079,.093],[.4,.08,.092],[tip-.013,.08,.087],[tip,.066,.073]]);
      for(const a of [-1,1]){
        box(ink,a*.036,.017,.272,.012,.023,.087);
        box(steel,a*.042,.016,.263,.004,.012,.057);
        box(latch,a*.036,-.011,.2,.012,.012,.029,.3);
        box(dark,a*.029,.018,.067,.013,.023,.078);
        for(let i=0;i<4;i++)box(ink,a*.036,.037,.178+.014*i,.009,.014,.008,-.18);
      }
      // The visible cheek riser and stock differ in height and rear profile.
      const high=weapon===1,compact=weapon===2;
      soft(high?oxide:rubber,0,high?.044:.035,compact?.06:.072,
        high?.078:.065,high?.038:.022,compact?.078:.115);
      for(let i=0;i<4;i++)box(ink,0,-.057+i*.027,-.005,.052,.009,.006);
      // Sloping comb, recoil pad ribbing and the sling attachment.
      for(const a of [-1,1]){
        rod(steel,a*.025,-.044,.026,a*.019,-.027,.102,.007,.009);
        box(ink,a*.032,.008,.055,.005,.027,.059,-.067);
        box(dark,a*.035,.014,.055,.003,.007,.043,-.067);
        box(edge,a*.036,-.009,.083,.004,.007,.007)
      }
      tube(dark,0,.009,.14,.025,.014,10);
      // Left-side latch under the support thumb, pin and selector witness.
      if(weapon!==1){
        box(steel,.05,.012,.251,.028,.015,.026);
        box(ink,.066,.012,.251,.009,.021,.041)
      }
      for(const a of [-1,1]){
        box(edge,.039*a,.014,.184,.008,.009,.009);
        box(ink,.04*a,-.011,.207,.007,.008,.024,.3);
      }
    }
    soft(rubber,0,-.017,.018,.072,.125,.046);
    bone=15;
    if(far){
      soft(ink,0,-.083,.331,.046,.142,.075,-.21);
      box(steel,0,-.156,.346,.052,.021,.086,-.21);
    }
    else{
      const short=weapon===1,curve=weapon===2?.016:short?.005:.029,h=short?.118:.165;
      pivot(0,0,.318);
      skin(rubber,[[-h,.047,.077,curve],[-h+.01,.051,.08,curve*.87],[-h*.64,.05,.08,curve*.32],[-.064,.05,.08,curve*.12],[-.018,.049,.077]],8,.23,.088);
      box(steel,0,-h,.318+curve,.056,.014,.086,-.2);
      for(const a of [-1,1])for(let j=0;j<3;j++){
        const z=.299+j*.019;
        rod(steel,.024*a,-.053,z,.024*a,-h*.64,z+curve*.32,.005,.007);
        rod(steel,.024*a,-h*.64,z+curve*.32,.024*a,-h+.018,z+curve*.77,.005,.007);
      }
    }
    bone=13;
    box(rubber,0,-.073,.214,.043,.106,.052,.21);
    for(let a of [-1,1]){
      box(ink,a*.038,.024,.217,.009,.014,.142);box(ink,a*.039,.021,.434,.009,.023,weapon===2?.141:.19);
      if(!far)for(let i=0;i<(weapon===2?4:6);i++){
        box(steel,a*.043,.021,.367+i*.032,.01,.018,.014);
        box(ink,a*.039,-.011,.369+i*.032,.007,.009,.021);
      }
    }
    box(steel,0,.053,.29,.044,.017,.266);
    if(weapon===1){
      tube(ink,0,.098,.249,.029,.235);
      tube(oxide,0,.098,.334,.041,.092);
      tube(glass,0,.098,.381,.032,.004);
      if(!far){
        for(const z of [.183,.262])soft(steel,0,.085,z,.062,.081,.02);
        tube(dark,0,.098,.119,.034,.056);
        pivot(0,.13,.241);
        skin(steel,[[0,.05,.05],[.017,.05,.05],[.019,.058,.058],[.032,.058,.058]],10);
        tube(glass,0,.098,.09,.026,.004,10);
        tube(ink,0,.098,.109,.036,.009,10);
        box(edge,.012,.108,.087,.012,.004,.002,0,0,-.35);
        box(ink,.034,.098,.24,.03,.039,.039);
        tube(rubber,0,.098,.371,.043,.016);
        for(const z of [.136,.177,.263,.319,.356])tube(dark,0,.098,z,z>.29?.043:.035,.008,12);
        for(let a of [-1,1])box(steel,.031*a,.083,.262,.013,.013,.029);
        tube(rubber,0,.098,.094,.028,.003,12);
      }
    }else{
      soft(ink,0,.071,.225,.054,.032,.079);
      if(weapon===0&&!far){
        // Short open reflex hood, contrasting with the rifle's closed tube.
        for(const a of [-1,1]){
          box(dark,a*.031,.101,.236,.009,.05,.057);
          box(steel,a*.027,.129,.236,.009,.016,.057,0,0,.63*a);
          box(latch,a*.037,.116,.236,.004,.005,.021)
        }
        box(dark,0,.136,.236,.051,.008,.057);
        box(glass,0,.105,.247,.054,.047,.005,-.14);
        box(edge,.012,.112,.241,.017,.003,.002,0,0,-.18);
      }else{
        tube(ink,0,.095,.234,.032,.063,10);
        tube(glass,0,.095,.266,.024,.003,10);
      }
      if(!far&&weapon===2){
        tube(oxide,0,.095,.258,.033,.011,10);
        tube(glass,0,.095,.202,.023,.003,10);
        tube(dark,0,.095,.211,.034,.009,10);
        box(edge,.009,.104,.199,.013,.003,.002,0,0,-.34);
        box(steel,.034,.098,.23,.015,.021,.023);
      }
      box(ink,0,.065,weapon===2?.47:.554,.021,.04,.023);
    }
    if(far)rod(ink,0,.008,.474,0,.008,muzzleZ,weapon===2?.055:.039);
    else{
      tube(ink,0,.008,(muzzleZ+.49)*.5,.016,muzzleZ-.49);
      const len=weapon===2?.149:.071;
      tube(steel,0,.008,muzzleZ-len*.5,weapon===2?.028:.022,len);
      tube(ink,0,.008,muzzleZ+.001,.013,.004);
      for(let j=0;j<3;j++)tube(rubber,0,.008,muzzleZ-.014-j*.019,weapon===2?.03:.024,.007);
      for(let j=0;j<(weapon===2?7:10);j++)box(dark,0,.058,.303+j*.026,.041,.009,.018);
      for(let a of [-1,1]){
        box(steel,a*.037,-.011,.315,.009,.027,.013);
        box(ink,a*.036,-.021,.264,.01,.008,.045,-.17);
      }
      // Trigger guard, stock rails, light and lens hood
      box(rubber,0,-.072,.268,.019,.01,.085);box(rubber,0,-.05,.294,.022,.049,.011);
      const lamp=weapon===2?.436:.474;
      tube(ink,-.052,.007,lamp,.019,.122);
      tube(dark,-.052,.007,lamp+.046,.023,.035,10);
      tube(edge,-.052,.007,lamp+.064,.016,.004,10);
      for(const k of [-1,1])box(steel,-.044,.005,lamp-.018+k*.018,.023,.041,.009);
      // Gas block, suppressor collar and small longitudinal vents.
      const socket=weapon===2?.504:.571;
      tube(dark,0,.008,socket,.023,.022,10);
      tube(steel,0,.008,socket+.016,.019,.008,10);
      for(const a of [-1,1]){
        box(ink,.021*a,.008,muzzleZ-.024,.006,.011,.029);
        box(edge,.021*a,.017,muzzleZ-.037,.003,.004,.014);
      }
    }
    }
    if(!far){
      // A two-point nylon sling. Weight the curved centre of the strap
      // separately so the two steel rings always stay on the receiver.
      const rear=.058,front=weapon===3?.716:weapon===2?.487:.557;
      const depth=weapon===3?.218:weapon===2?.17:.202;
      for(const z of [rear,front]){
        box(dark,-.041,-.017,z,.048,.016,.025);
        box(steel,-.063,-.025,z,.009,.021,.027);
        box(lining,-.068,-.028,z,.005,.012,.017);
        box(ink,-.068,-.036,z,.007,.005,.031)
      }
      pivot(0,0,0);swatch(web);
      for(let j=0;j<=16;j++){
        const a=j/16,t=a*a*(3-2*a),w=4*a*(1-a),x=-.064-.051*w,
          y=-.033-depth*w,z=rear+(front-rear)*t,dy=depth*(8*a-4),dz=(front-rear)*6*a*(1-a),
          l=.014/Math.hypot(dy,dz),i=pos.length/3;
        for(let k=0;k<4;k++){
          const left=k<2,q=k===0||k===3?-1:1;
          add(x+(left?-.003:.003),y+dz*l*q,z-dy*l*q,(left?1.1:.72)*(j===3||j===14?.41:1));
          uv[uv.length-2]=.00066+.0003*(q===1?.96:.04);uv[uv.length-1]=a*.00088;
          sk[sk.length-3]=20;wt[wt.length-4]=1-w;wt[wt.length-3]=w;
          if(j){
            const m=i+k,n=i+(k+1)%4;
            idx.push(m-4,n,n-4,m-4,m,n)
          }
        }
      }
      // Moving breech, interrupted slot, small pins and the worn lip of
      // the action. The hand and the bolt share travel during cycling.
      const breech=weapon===3?.245:.251;
      box(ink,.041,.011,breech,.006,.03,.109);
      bone=19;box(steel,.045,.012,breech+.012,.006,.023,.067);
      box(edge,.047,.021,breech+.01,.004,.003,.059);
      box(0x816439,.047,.007,breech+.034,.004,.009,.013);
      if(weapon===1){
        rod(dark,.045,.006,.256,.077,-.002,.257,.01,.009);
        tube(steel,.077,-.002,.257,.012,.019);
        tube(ink,.077,-.002,.245,.009,.007)
      }else if(weapon!==3)box(dark,.05,.012,.238,.014,.012,.017);
      bone=13;
      for(let j=-1;j<=1;j+=2){
        box(edge,.039*j,.035,.283,.004,.003,.084);
        box(ink,.038*j,-.017,.302,.007,.011,.011);
        box(steel,.042*j,-.017,.302,.003,.004,.004)
      }
      if(weapon===1||weapon===0){
        // Short fabric handguard wrap. Taper the ends against the rail.
        for(let j=0;j<3;j++){
          const z=.494+j*.016;
          box(j===1?lining:web,0,-.007,z,.083,.073,.018,.062,0,-.027);
          box(kitSeam,-.043,.003,z,.004,.049,.004,.062,0,-.027)
        }
        tube(steel,0,.008,muzzleZ-.043,.025,.005);
      }
    }
    if(far){
      soft(rubber,-.013,-.058,.217,.096,.103,.094,.135);
      bone=14;soft(rubber,.012,-.041,.447,.115,.096,.12,-.12);
    }else{
      // Palm, flexed digits and thumb ride their own hand bone during reload.
      pill(ink,-.024,-.061,.204,.084,.115,.104,.18,0,.1);
      pill(vest,-.052,-.055,.201,.041,.083,.081,.19,0,.1);
      pill(rubber,.024,-.019,.207,.034,.043,.084,.11,-.28,.05);
      pill(rubber,-.023,-.049,.269,.023,.021,.071,-.09,.36,0,6);
      rod(dark,-.012,-.048,.296,.008,-.053,.275,.017,.016);
      // Rubber knuckle pads stand proud of the textile glove backs.
      for(let j=0;j<3;j++)box(ink,-.07,-.037-j*.018,.213-j*.005,.011,.013,.041,.18,0,.11);
      for(let j=0;j<3;j++){
        const y=-.053-j*.02,z=.244-.005*j;
        pill(dark,-.011,y,z,.067,.026,.036,-.03,.18,-.053,6);
        pill(rubber,.024,y,z-.01,.031,.024,.045,.06,.24,0,6);
      }
      bone=14;
      pill(rubber,.023,-.05,.436,.089,.089,.129,-.12,-.1);
      pill(vest,.05,-.026,.441,.044,.077,.119,-.12,-.1);
      pill(dark,.045,-.002,.466,.033,.041,.092,-.17);
      for(let j=0;j<3;j++)box(ink,.069,-.024,.418+j*.024,.009,.038,.017,-.12,-.1);
      for(let j=0;j<4;j++){
        const z=.409+j*.024,y=.003*Math.abs(j-2);
        pill(dark,-.015,y-.06,z,.073,.034,.027,0,0,.22,6);
        pill(rubber,-.042,y-.032,z,.031,.069,.024,.037,0,-.17,6);
      }
    }
    // Bake self-occlusion from the actual assembled carrier. Rasterise one
    // orthographic depth field for each face of the chest in bind space.
    // A single 128² texture is shared by every weapon and actor using the
    // same outfit. No scene depth pass, framebuffer or per-frame CPU work.
    if(!far&&!cache.ao[person]){
      const N=128,size=N*N,depth=new Float32Array(2*size);
      const raster=(a,b,c)=>{
        const x=(pos[a]+.32)*200,y=(pos[a+1]+.134)*200,z=pos[a+2],
          u=(pos[b]-pos[a])*200,v=(pos[b+1]-pos[a+1])*200,
          s=(pos[c]-pos[a])*200,t=(pos[c+1]-pos[a+1])*200,det=u*t-s*v;
        if(Math.abs(det)<.03)return;
        const sign=det<0?-1:1;
        const dx=((pos[b+2]-z)*t-(pos[c+2]-z)*v)/det,
          dy=((pos[c+2]-z)*u-(pos[b+2]-z)*s)/det;
        const x0=Math.max(0,Math.ceil(x+Math.min(0,u,s)-.5)),
          x1=Math.min(127,Math.floor(x+Math.max(0,u,s)-.5)),
          y0=Math.max(0,Math.ceil(y+Math.min(0,v,t)-.5)),
          y1=Math.min(127,Math.floor(y+Math.max(0,v,t)-.5));
        for(let q=y0;q<=y1;q++){
          const j=q+.5-y;
          let k=q*N+x0+(sign<0?0:size);
          for(let r=x0;r<=x1;r++,k++){
            const i=r+.5-x,l=(i*t-j*s)*sign,m=(j*u-i*v)*sign;
            if(l>=0&&m>=0&&l+m<=det*sign)depth[k]=Math.max(depth[k],sign*(z+i*dx+j*dy))
          }
        }
      };
      for(let i=0;i<idx.length;i+=3){
        const a=idx[i];
        if(sk[a*4]===1||sk[a*4]===17)raster(a*3,idx[i+1]*3,idx[i+2]*3)
      }
      const rgba=new Uint8Array(4*size).fill(255);
      for(let face=0;face<2;face++){
        const base=face*size;
        for(let y=6;y<122;y++)for(let x=6;x<122;x++){
          const p=y*N+x,i=base+p,d=depth[i];
          if(d<.035)continue;
          // Resolve fine strap contacts and broad overhangs at different
          // radii. The upper hemisphere contributes most of the shadow.
          const near=sat((depth[i+N]-d-.003)*145)+sat((depth[i-1]-d-.003)*131)+
            sat((depth[i+1]-d-.003)*131)+sat((depth[i-N]-d-.003)*119);
          const mid=sat((depth[i+3*N]-d-.008)*68)+sat((depth[i+2*N-2]-d-.008)*68)+
            sat((depth[i+2*N+2]-d-.008)*68)+sat((depth[i+3]-d-.009)*65)+
            sat((depth[i-3]-d-.009)*65)+sat((depth[i-3*N]-d-.009)*65);
          const high=sat((depth[i+6*N]-d-.015)*34)+sat((depth[i+4*N-4]-d-.014)*32)+
            sat((depth[i+4*N+4]-d-.014)*32);
          rgba[4*p+face]=Math.max(66,255-41*near-24*mid-23*high);
        }
      }
      // Double needle stitching, a compressed rim and the folds that
      // radiate from its corners. Bake once, then copy to each AO map.
      if(!cache.stitches){
        const stitches=cache.stitches=new Uint8ClampedArray(size*2);
        for(let y=0;y<N;y++)for(let x=0;x<N;x++){
          const i=2*(y*N+x),u=Math.abs(63.5-x),v=Math.abs(63.5-y);
          const d=53-Math.max(u,v)-Math.max(0,Math.min(u,v)-39)*.35;
          const axis=u>v?y:x,thread=(axis%6)<4;
          const fold=sat((u+v-47)/50),tuck=Math.cos(.21*x+.27*y+1.6*Math.sin(.14*y))*fold;
          const seam=sat(1-Math.abs(d)*.39),piping=sat(1-Math.abs(d+3)*.59);
          const needle=thread?sat(1-Math.abs(d-3.6)*.85):0;
          stitches[i]=136-89*seam+50*piping+75*needle+33*tuck-31*sat(-d*.33);
          stitches[i+1]=128-63*seam+67*piping+84*needle+63*tuck;
        }
      }
      for(let i=0;i<size;i++){
        rgba[i*4+2]=cache.stitches[i*2];
        rgba[i*4+3]=cache.stitches[i*2+1];
      }
      const map=new T.DataTexture(rgba,N,N);
      map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
      map.generateMipmaps=true;map.needsUpdate=true;
      cache.ao[person]=map;
    }
    // Local occlusion is baked once in joint space. The plate lies under the
    // harness, and folds and cartridges remain darker near attachment points.
    if(!far)for(let j=0,i=0;j<sk.length;j+=4,i+=3){
      const id=sk[j],x=Math.abs(pos[i]),y=pos[i+1],z=pos[i+2];
      let ao=1;
      if(id===1||id===17){
        const rim=sat((.19-x)*16);
        if(z<0){
          const inset=sat((packW*.49-x)*32)*sat((topY-y)*18)*sat((y-.024)*25);
          ao-=.41*inset*sat((z-packZ)*19);
          ao-=.33*inset*sat((backZ+.04-z)*31)*sat((z-backZ+.038)*26);
        }else{
          ao-=.32*rim*sat((.258-y)*16)*sat((.2-z)*23);
          ao-=.23*sat((y-.32)*16)*sat((.126-x)*22);
        }
      }else if(id===2||id===16){
        ao-=.31*sat((-y-.069)*18)*sat((.13-z)*9);
        ao-=.19*sat((.051-Math.abs(y-.017))*21)*sat((z-.035)*12)*sat((.111-z)*44);
      }else if(id===3||id===5){
        ao-=.29*sat((.089-Math.abs(y+.08))*14)*sat((.088-x)*27);
      }else if(id===7||id===10){
        ao-=.42*sat((y+.18)*7)*sat((.088-x)*15);
      }else if(id===13||id===14){
        ao-=.21*sat((.056-x)*27)*sat((.061-y)*35);
      }
      if(ao<1){colors[i]*=ao;colors[i+1]*=ao;colors[i+2]*=ao}
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('kit',new T.Uint8BufferAttribute(surface,4,true));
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
    // Overlapping broken clusters at two scales. Wrap each cluster over
    // both edges of the tile instead of clipping the print at a seam.
    for(let n=0;n<385;n++){
      const l=[42,80,113,168,201][Math.floor(r()*5)];
      c.fillStyle='rgba('+l+','+l+','+l+',.78)';
      let x=r()*256,y=r()*256,h=(n<116?1:.46)*(.41+.65*r());
      c.beginPath();
      for(let j=0;j<16;j++){
        x=(x+(r()-.41)*21*h+256)%256;y=(y+(r()-.55)*12*h+256)%256;
        const a=(3+r()*10)*h,b=(2+r()*7)*h;
        const dx=x<15?256:x>241?-256:0,dy=y<15?256:y>241?-256:0;
        for(let tx=0;tx<=(dx?1:0);tx++)for(let ty=0;ty<=(dy?1:0);ty++){
          const u=x+dx*tx,v=y+dy*ty;
          c.moveTo(u-a,v+b*.24);c.lineTo(u-a*.69,v-b*.51);c.lineTo(u+a*.6,v-b);
          c.lineTo(u+a,v-b*.28);c.lineTo(u+a*.32,v+b*.72);c.lineTo(u-a*.43,v+b);
        }
      }
      c.fill();
    }
    // Bake two heights into unused channels of the existing seamless
    // camouflage tile. Broad folds and finer compression wrinkles share a
    // texture fetch with pigment. Nothing is recomputed during a pose.
    const image=c.getImageData?.(0,0,256,256),texels=image?.data;
    const waves=new Float32Array(256);
    for(let i=0;i<256;i++)waves[i]=Math.sin(i*TAU/256);
    const wave=n=>waves[n&255];
    if(texels)for(let y=0,p=0;y<256;y++)for(let x=0;x<256;x++,p+=4){
      const a=x+18*wave(y*2+x)+12*wave(y-x*3),b=y+9*wave(2*x+y)+5*wave(x*5-y*2);
      const broad=wave(b*7-a*2+12*wave(a*2+b))+wave(a*3+b*5)*.58;
      const seam=wave(b*13-3*a+23*wave(3*a-b))+wave(6*a+7*b)*.43;
      const press=wave(9*a+2*b+11*wave(a-b*8));
      texels[p+1]=147+43*broad-62*Math.max(0,1-2.7*Math.abs(broad));
      texels[p+2]=139+31*press-67*Math.max(0,1-1.93*Math.abs(seam));
    }
    if(texels)c.putImageData(image,0,0);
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
  const v=style;
  // All immutable attributes stay shared. Only climate colours are private
  // to the actor, including CPU rendering and the freely rotating inspector.
  function form(id,far){
    const pool=far?cache.far:cache.geo,k=slot*4+id;
    const source=pool[k]||(pool[k]=build(v,far,id)),form=new T.BufferGeometry();
    form.setIndex(source.index);
    for(const [key,a] of Object.entries(source.attributes))form.setAttribute(key,key==='color'?a.clone():a);
    form.userData.base=source.attributes.color.array;
    return form;
  }
  function outfit(id){
    return bodyKits[id]||(bodyKits[id]=[form(id,false),form(id,true)]);
  }
  const initial=outfit(loadout),
    mat=new T.MeshPhongMaterial({map:makeSoldier.faceAtlas||null,vertexColors:true,specular:0x191b1e,shininess:18,transparent:holo,opacity:holo?.72:1}),
    mesh=new T.SkinnedMesh(initial[0],mat),root=new T.Group(),b=Array.from({length:21},()=>new T.Bone()),rig=new T.Bone(),
    shadow=new T.Mesh(soleBuffer,cache.shadow),scan=holo||ally?null:new T.SkinnedMesh(initial[0],cache.scan),
    muzzle=new T.Object3D(),flame=new T.Sprite(new T.SpriteMaterial({map:cache.flash,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})),
    flexion={value:new Float32Array(4)},clock={value:0},rimTint={value:new T.Color()},bounceTint={value:new T.Color()},rain={value:0},flashEnergy={value:0};
  // Dominant textile dye, two light sources, and surface moisture.
  const climates=[
    [0x50675d,0xb0eaff,0xffdca1,.06], [0xa08865,0xffc284,0xf49053,0],
    [0x34405a,0x42ddff,0xff518f,.94], [0x4a5c33,0xb5df88,0x78c8ac,.55],
    [0xb0c2cd,0x86cdff,0xedf5ff,.16], [0x94795a,0xffb371,0xff952e,.03],
    [0x455545,0xa9ccef,0x87a57d,.32], [0xb9a688,0xffdda7,0xf5c582,.01]
  ];
  const dye=new T.Color(),markers=new T.Color();
  function paint(g){
    const {kit,color}=g.attributes,c=color.array,material=kit.array,ref=g.userData.base;
    // The small variations are baked only when swapping kits or climate.
    for(let i=0,k=0;i<c.length;i+=3,k+=4){
      const weight=material[k]/255;
      if(weight){
        const luma=ref[i]*.27+ref[i+1]*.62+ref[i+2]*.11;
        const gain=weight*(person===8?.1:zone===4?.48:.32),shade=Math.min(1.72,luma/(style===1?.183:style===0?.105:.067));
        c[i]=ref[i]*(1-gain)+gain*dye.r*shade;
        c[i+1]=ref[i+1]*(1-gain)+gain*dye.g*shade;
        c[i+2]=ref[i+2]*(1-gain)+gain*dye.b*shade;
      }else if(material[k+2]){
        if(player||ally){
          c[i]=markers.r;c[i+1]=markers.g;c[i+2]=markers.b;
        }else{
          c[i]=ref[i];c[i+1]=ref[i+1];c[i+2]=ref[i+2];
        }
      }
    }
    color.needsUpdate=true;
  }
  function setRegion(index=0,dusk=false,force=false){
    const id=climates[index]?+index:0;
    if(!force&&id===zone&&!!dusk===twilight)return;
    zone=id;twilight=!!dusk;
    const [pigment,rim,fill,water]=climates[id];
    dye.setHex(pigment);markers.setHex(player?0x73a19b:0x3db4be);
    rimTint.value.setHex(rim).multiplyScalar(id===2?.69:twilight?.52:.32);
    bounceTint.value.setHex(fill).multiplyScalar(id===2?.62:twilight?.33:.13);
    rain.value=water;
    paint(mesh.geometry);paint(farMesh.geometry);
  }
  function equip(id,localPlayer){
    const kind=id===0?0:id===1?2:id===2?1:id===3?3:loadout;
    if(kind===loadout&&player===localPlayer)return;
    const pair=outfit(kind);
    mesh.geometry=pair[0];farMesh.geometry=pair[1];
    loadout=kind;player=localPlayer;muzzle.position.z=lengths[kind];
    setRegion(zone,twilight,true);
  }
  mat.onBeforeCompile=s=>{
    s.vertexShader='attribute vec4 kit; varying vec4 kitSurface; varying vec3 kitCoord; uniform vec4 flexion;\n'+
      s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        kitCoord=position;
        kitSurface=kit;
        float bone=skinIndex.x;
        kitSurface.b+=(bone==1.||bone==17.)?2.:0.;
        // The same two-link solve drives the sleeve and trouser folds.
        // Only the near geometry carries compression weights.
        if(uv.x==.0005 && uv.y!=.0005 && bone>=3. && bone<12.){
          float bend=bone<5.?flexion.x:bone<7.?flexion.y:bone<10.?flexion.z:flexion.w;
          float fold=bend*(uv.y*2000.-1.);
          transformed.xz*=1.+.133*fold;
          transformed.y+=.0058*fold;
          vColor.rgb*=1.+.5*fold;
        }
      `);
    Object.assign(s.uniforms,{flexion,cloth:{value:cache.camo},suitAO:{value:cache.ao[person]},gearTile:makeSoldier.gearTile||(makeSoldier.gearTile={value:cache.camo}),kitClock:clock,rimTint,bounceTint,rain,flashEnergy});
    s.fragmentShader='varying vec4 kitSurface; varying vec3 kitCoord; uniform float kitClock, rain, flashEnergy; uniform vec3 rimTint,bounceTint; uniform sampler2D cloth,gearTile,suitAO;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        // Oblique cutting direction avoids mirror seams down a backpack
        // and carries a continuous weave from each strap into its gusset.
        vec2 weave=vec2(kitCoord.x-.67*kitCoord.z+.21*kitCoord.y, kitCoord.y+.36*kitCoord.z-.19*kitCoord.x);
        vec3 drape=texture2D(cloth,weave*1.67).rgb;
        float terrain=drape.r;
        float fade=1.-smoothstep(2.,9.,length(vViewPosition));
        float fiber=texture2D(cloth,weave*9.4).r;
        // Broken dye islands retain recognisable silhouettes after mip
        // filtering. Earth and slate variants use different accent yarns.
        float island=smoothstep(.16,.76,terrain+.16*(fiber-.5));
        vec3 pigment=mix(vec3(.39,.405,.35),vec3(1.5,1.44,1.37),island);
        pigment+=vec3(.18,.13,.08)*smoothstep(.68,.82,terrain);
        diffuseColor.rgb*=mix(vec3(1.),pigment,kitSurface.r*kitSurface.r);
        diffuseColor.rgb*=1.+fade*(fiber-.51)*(.11+.57*kitSurface.r);
        float pores=texture2D(cloth,weave*39.4).r;
        float skinMask=smoothstep(.8,1.,kitSurface.a);
        float hairMask=kitSurface.a*(1.-skinMask);
        float textile=kitSurface.r;
        float textileMask=smoothstep(.09,.42,textile);
        float crease=(drape.g-.502)*(.41+.52*textile)+(drape.b-.49)*.58;
        #ifdef USE_MAP
          if(vMapUv.x<.00048&&fade>.02){
            vec2 hem=texture2D(suitAO,vMapUv*2173.913).ba;
            diffuseColor.rgb*=1.+1.39*(hem.x-.52)*fade;
            crease+=.88*(hem.y-.5);
          }
          if(vMapUv.x>.00064 && vMapUv.x<.00099 && fade>.02){
            float transverse=(vMapUv.x-.00066)*3333.333;
            float along=(vMapUv.y*1000.)*85.135;
            float folded=.9-.46*smoothstep(.35,.5,abs(transverse-.5));
            float seam=1.-smoothstep(.034,.115,abs(abs(transverse-.5)-.307));
            float stitch=seam*mix(.19,.71,smoothstep(.27,.63,fract(along)));
            diffuseColor.rgb*=1.+(folded+stitch-.89)*fade;
            crease+=(stitch*.52+folded-.85)*fade;
          }
        #endif
        diffuseColor.rgb*=1.+crease*textileMask*fade;
        float metal=smoothstep(.31,.54,kitSurface.g)*(1.-smoothstep(.78,.99,kitSurface.g));
        // Material-specific close detail from four square swatches.
        float grainValue=.5;
        if(fade>.01 && skinMask<.5){
          vec2 quadrant=textile>.76?vec2(0.,.5):textile>.1?vec2(.5):kitSurface.g>.36?vec2(0.):vec2(.5,0.);
          vec2 panelUV=quadrant+.009+.482*(1.-abs(2.*fract(weave*1.15)-1.));
          grainValue=texture2D(gearTile,panelUV).r;
          float contrast=(grainValue-.49)*(1.48+.96*textile);
          diffuseColor.rgb*=max(.18,1.+contrast*fade);
          // Abraded lacquer exposes cool metal along fine scratches.
          float scuff=max(contrast-.062,0.)*fade;
          diffuseColor.rgb+=mix(vec3(.084,.081,.07),vec3(.33,.345,.36),metal)*scuff;
        }
        float film=rain*(.51+.49*smoothstep(.54,.8,fiber))*(1.-skinMask*.71);
        diffuseColor.rgb*=1.+fade*(pores-.51)*(.28*textile+.21*skinMask+hairMask);
        diffuseColor.rgb*=1.-.25*film*textile;
        // Pack membership shares the tape channel in the vertex shader.
        // The local projection sticks to the torso through all animation.
        float carrier=step(1.5,kitSurface.b);
        float occlusion=1.;
        if(carrier>.5 && fade>.02){
          vec2 cavity=texture2D(suitAO,(kitCoord.xy+vec2(.32,.134))*1.5625).rg;
          occlusion=mix(1.,kitCoord.z<0.?cavity.x:cavity.y,fade);
          diffuseColor.rgb*=occlusion;
        }
        totalEmissiveRadiance+=(kitSurface.b-2.*carrier)*diffuseColor.rgb*.185;
      `)
      .replace('#include <lights_phong_fragment>',`#include <lights_phong_fragment>
        // Screen derivatives recover height variation from existing samples.
        // A bounded, filtered perturbation prevents glitter on distant cloth.
        float relief=grainValue*(1.-skinMask)+.21*pores+.16*fiber+textileMask*crease;
        vec2 slope=clamp(vec2(dFdx(relief),dFdy(relief)),vec2(-.16),vec2(.16));
        float wrinkles=(.53+textile*.68)*(1.-.73*kitSurface.g);
        normal=normalize(normal-vec3(slope,0.)*wrinkles*fade);
        float lacquer=clamp(kitSurface.g+fade*(grainValue-.5)*.32,0.,1.);
        material.specularColor=occlusion*vec3(.004+.26*lacquer*lacquer+.037*film+.016*skinMask+.012*textile);
        material.specularShininess=12.+lacquer*68.+film*33.;
        float rimLight=1.-abs(dot(normal,normalize(vViewPosition)));
        vec3 edgeTint=mix(bounceTint,rimTint,smoothstep(-.72,.45,normal.x+.32*normal.y));
        vec3 reflected=reflect(-normalize(vViewPosition),normal);
        float horizon=smoothstep(-.07,.11,reflected.y);
        float optic=smoothstep(.8,.98,lacquer);
        // Broad sky reflection along machined bevels, subdued on rubber.
        float sky=clamp(reflected.y*.6+.46,0.,1.);
        totalEmissiveRadiance+=mix(bounceTint*.03,rimTint*.11,sky*sky)*metal*fade;
        float edge=rimLight*rimLight;
        // Dry, frayed yarn lifts towards the light. Rain darkens the
        // exposed fibres and leaves a tighter glint on steel bevels.
        float fuzz=textileMask*fade*(.104+.18*fiber)*(1.-film*.73);
        float bevel=metal*fade*smoothstep(.28,.74,rimLight);
        totalEmissiveRadiance+=occlusion*edgeTint*(fuzz*edge+bevel*(.041+.148*sky*sky));
        float waterLight=1.+.1*rain*sin(kitClock*2.+normal.y*2.);
        totalEmissiveRadiance+=edgeTint*edge*(.066+.54*lacquer*lacquer+.14*film)*waterLight;
        float glint=1.-smoothstep(.012,.049,abs(reflected.y-.42));
        totalEmissiveRadiance+=(mix(bounceTint*.024,rimTint*.19,horizon)+glint*rimTint*.36)*optic;
        totalEmissiveRadiance+=rimTint*(.044*textile+.06*hairMask)*edge*edge;
        totalEmissiveRadiance+=vec3(.011,.005,.003)*skinMask*(.37+edge);
        totalEmissiveRadiance+=vec3(.28,.115,.034)*flashEnergy*max(0.,normal.y+.18)*(.45+.55*lacquer);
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
  // A newly decoded atlas can be attached even after entering a match.
  (makeSoldier.materials||(makeSoldier.materials=new Set())).add(mat);
  mat.customProgramCacheKey=()=>holo?'kitHolo':'kitSoldier';
  const lod=new T.LOD(),farMesh=new T.SkinnedMesh(initial[1],mat);
  root.add(lod,shadow,rig);rig.add(...b);
  mesh.bind(new T.Skeleton(b));mesh.receiveShadow=!holo;
  mesh.boundingSphere=new T.Sphere(new V(0,.74,0),2.17);
  farMesh.bind(mesh.skeleton,new T.Matrix4());farMesh.boundingSphere=mesh.boundingSphere;
  farMesh.receiveShadow=mesh.receiveShadow;farMesh.visible=false;
  lod.addLevel(mesh,0);lod.addLevel(farMesh,15,.14);
  lod.update=function(camera){
    this.levels[1].distance=(player?9.1:4.8)*Math.abs(camera.projectionMatrix.elements[5])/camera.zoom;
    T.LOD.prototype.update.call(this,camera);
    if(scan&&scan.visible)scan.geometry=farMesh.visible?farMesh.geometry:mesh.geometry;
  };
  if(scan){
    scan.bind(mesh.skeleton,new T.Matrix4());scan.boundingSphere=mesh.boundingSphere;
    scan.renderOrder=6;scan.visible=false;root.add(scan);
  }
  shadow.position.y=.013;shadow.visible=!holo;
  b[13].add(muzzle);muzzle.position.set(0,.008,lengths[loadout]);muzzle.add(flame);flame.position.z=.065;flame.visible=false;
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
    // Chord length gives sin²(bend / 2) directly, without an acos.
    flexion.value[index===3?0:index===5?1:index===7?2:3]=sat(((u+l)*(u+l)-r*r)/(3*u*l));
    segment(b[index],start,joint,u);segment(b[index+1],joint,end,l);
  }
  function ramp(t,a,b){const v=sat((t-a)/(b-a));return v*v*(3-2*v)}
  let banking=0,flight=0,skid=0,landing=0,wasFlying=false,phase=Math.random(),aim=0,turn=0,lastYaw=0,shotAge=10,lastFire=0,drift=0,vx=0,vz=0,seed=phase*TAU,braced=0,hitSide=Math.sin(seed),lastHit=0,hitAge=10;
  const sole=new V(),rotY=new V(0,1,0),rotZ=new V(0,0,1),palmQ=new Q(),magOffset=new V(),magCenter=new V();
  // Two reusable contact frames per actor. Record the ankle in room coordinates
  // so changes of heading and speed do not sweep the planted foot across the floor.
  const soles=[{held:false,sx:0,sz:0,angleLag:0},{held:false,sx:0,sz:0,angleLag:0}];
  let leftYaw=0,rightYaw=0,swingFoot=0,pivotProgress=1,drive=0,brake=0,loose=0,stagger=0;
  // Keep the previous frame's load transfer independent of the camera.
  const rotX=new V(1,0,0),handle=new V();
  let crouched=0,lowered=0,shouldering=0,impulse=0;
  const mobility=.94+.015*((person*7+1)%9);
  let sideDrive=0,surge=0,pace=0,settle=1,stepping=false,planted=0,compression=0,pressure=0;
  let prevX=0,prevZ=0,supportSpan=0,slideSide=1,sliding=false;
  let pivotFrom=0,transfer=0,turnLag=0,shoulderTwist=0,forwardBias=0;
  const barrelSpring={x:0,q:0},stockSpring={x:0,q:0};
  let shoulderPressure=0,strapSide=0,strapLift=0,strapSwing=0;
  // A brief upper-body response and a delayed transfer through the legs.
  const impactSpring={x:0,q:0},stepSpring={x:0,q:0};
  let deflect=0,flinch=0,pushOff=0,carrySide=0,react=0,exhale=0;
  const flatQ=new Q(),slingAxis=new V(),fallGround=new V(),fallInv=new Q();
  // Back panel, equipment and helmet support heights at full extension.
  const packSupport=[.333,.309,.295,.226,.32,.349,.279,.252,.347][person],
    helmetSupport=[.149,.134,.182,.225,.156,.155,.136,.207,.151][person];
  const heelStart=[new V(),new V()],fallWorld=new V();
  let falling=false,loadedFoot=0,fallSide=0,settlingRate=0;
  // Trailing mass at the shoulder mounts and the stroke of the action.
  // Exponentials, including their cascaded delays, work for low-detail
  // actors as well as operators updated every frame.
  let packSwing=0,packHeave=0,packTilt=0,packImpact=0,whip=0,previousPitch=0,stockYaw=0,stockPitch=0;
  const strapAxis=new V(0,.33,-.147),antennaAxis=new V(radioX+(radioX>0?.006:-.006),.343,-.138-packD*.5);
  const loadMass=[1.07,.95,.85,.67,1.13,1.17,1.06,.69,1.15][person];
  function hinge(frame,base,joint,x,y,z){
    frame.rotation.set(x,y,z,'YXZ');
    frame.quaternion.premultiply(base.quaternion);
    frame.position.copy(joint).applyQuaternion(base.quaternion).add(base.position);
    delta.copy(joint).applyQuaternion(frame.quaternion);frame.position.sub(delta)
  }
  // Exact damped-oscillator step. q is the quadrature component of x.
  // Add the sampled shot impulse to the ongoing motion, including shots
  // arriving partway through a longer update on a distant character.
  function recoilStep(spring,dt,age,force,damping,frequency){
    const x=spring.x,q=spring.q,decay=Math.exp(-damping*dt),
      c=Math.cos(frequency*dt)*decay,s=Math.sin(frequency*dt)*decay;
    spring.x=c*x+s*q;
    spring.q=c*q-s*x;
    if(force){
      const strength=force*Math.exp(-damping*age);
      spring.x+=strength*Math.sin(frequency*age);
      spring.q+=strength*Math.cos(frequency*age)
    }
    return spring.x
  }
  function update(dt,s){
    if(s.gun!==undefined||s.player!==undefined)equip(s.gun,s.player===undefined?player:!!s.player);
    if(s.region!==undefined||s.dusk!==undefined)setRegion(s.region??zone,s.dusk??twilight);
    const t=s.time||0,f=sat(s.death||0),d=ramp(f,.024,.81),alive=1-d,
      hit=sat(s.hit||0)*alive,fire=sat(s.fire||0)*alive,
      pitch=Math.min(.88,Math.max(-.82,s.pitch||0))*alive,eff=1-Math.exp(-17*dt);
    const yaw=root.rotation.y,inspect=!!s.inspect;
    const vault=sat(s.vault||0)*alive,glide=sat(s.slide||0),bank=Math.max(-1,Math.min(1,s.lean||0)),
      low=sat(s.crouch||0),stow=sat(s.swap||0);
    if(!dt){
      banking=bank;flight=s.airborne?1:0;skid=glide;landing=0;wasFlying=!!s.airborne;
      crouched=low;lowered=stow;impulse=0;slideSide=1;sliding=false;
      leftYaw=rightYaw=yaw;swingFoot=0;pivotProgress=1;drive=brake=loose=stagger=0;
      surge=sideDrive=pace=compression=pressure=supportSpan=0;stepping=false;settle=1;
      pivotFrom=yaw;transfer=turnLag=shoulderTwist=forwardBias=shouldering=0;
      barrelSpring.x=barrelSpring.q=stockSpring.x=stockSpring.q=shoulderPressure=0;
      strapSide=strapLift=strapSwing=0;
      impactSpring.x=impactSpring.q=stepSpring.x=stepSpring.q=0;
      deflect=flinch=pushOff=carrySide=react=exhale=0;falling=false;
      packSwing=packHeave=packTilt=packImpact=whip=stockYaw=stockPitch=0;previousPitch=pitch;
      for(let i=0;i<2;i++){
        const pin=soles[i];
        pin.held=false;pin.sx=pin.sz=pin.angleLag=0
      }
    }
    if(wasFlying&&!s.airborne)landing=flight;
    wasFlying=!!s.airborne;
    landing*=Math.exp(-13*dt);
    flight+=(+wasFlying-flight)*(1-Math.exp(-dt*(wasFlying?13:28)));
    banking+=(bank-banking)*(1-Math.exp(-11*dt));
    // Enter a slide heel first with whichever boot was already ahead.
    // Hold that side through recovery, even while the player turns.
    if(glide>.02&&!sliding){
      slideSide=b[12].position.z>=b[9].position.z?1:-1;sliding=true
    }else if(glide<.01&&skid<.04)sliding=false;
    skid+=(glide-skid)*(1-Math.exp(-(glide>skid?18:23)*dt));
    crouched+=(low-crouched)*(1-Math.exp(-dt*(low>crouched?21:15)));
    lowered+=(stow-lowered)*(1-Math.exp(-dt*(stow>lowered?33:20)));
    const slidePose=skid*alive*(1-vault),air=flight*alive*(1-vault),
      free=alive*(1-slidePose)*(1-air)*(1-vault),bankingPose=banking*free,
      c=crouched*free,drop=(low-crouched)*free;
    if(!holo)shadow.visible=!s.airborne&&vault<.48;
    if(!dt){lastYaw=yaw;aim=turn=drift=lastHit=lastFire=vx=vz=braced=0;shotAge=hitAge=10}
    // The head acquires the target before the weight shifts into the stock.
    const deltaYaw=yaw-lastYaw,dySin=Math.sin(deltaYaw),dyCos=Math.cos(deltaYaw);
    lastYaw=yaw;
    turn+=(Math.max(-1,Math.min(1,Math.atan2(dySin,dyCos)/(7*dt+.00001)))-turn)*eff;
    const pump=loadout===3,bolt=loadout===1,compact=loadout===2;
    // A braced stance damps muzzle rise. The slower shoulder response
    // continues after the barrel has started returning to the sight line.
    const triggered=fire>lastFire+.06;
    if(triggered){
      shotAge=(1-fire)/12;
      impulse=(pump?1.57:bolt?1.34:compact?.77:1.08)*(1-.17*c-.07*shouldering);
      pressure=Math.min(1,pressure+(compact?.28:pump?.69:bolt?.58:.42));
    }else shotAge+=dt;
    if(pressure>.0001)pressure*=Math.exp(-dt*3.8);else pressure=0;
    shoulderPressure+=(pressure-shoulderPressure)*eff;
    lastFire=fire;
    let kick=0,absorb=0,rack=0;
    if(shotAge<.87){
      const rate=compact?1.24:pump?.8:bolt?.91:1,force=triggered?impulse:0;
      kick=alive*recoilStep(barrelSpring,dt*rate,shotAge*rate,force,16.5,35);
      absorb=alive*recoilStep(stockSpring,dt*rate,shotAge*rate,force,11.7,20);
      if(pump)rack=alive*ramp(shotAge,.101,.243)*(1-ramp(shotAge,.29,.433));
    }else if(barrelSpring.q||stockSpring.q){
      barrelSpring.x=barrelSpring.q=stockSpring.x=stockSpring.q=0
    }
    const struck=hit>lastHit+.059;
    if(struck){
      hitSide=Number.isFinite(s.hitSide)?s.hitSide:Math.cos(18*t+seed)<0?-1:1;
      hitAge=0
    }
    if(f>0&&!falling&&Number.isFinite(s.hitSide))hitSide=s.hitSide;
    lastHit=hit;hitAge+=dt;
    // A second hit adds to the current response. The yielding knee and
    // the shooting shoulder have different recovery times. Do not snap the
    // head to an opposite incoming direction on successive frames.
    if(hitAge<1.05){
      const force=struck?(.86+.14*hit)*(1-.13*c-.19*shouldering):0;
      flinch=recoilStep(impactSpring,dt,dt,force,14.6,29);
      pushOff=recoilStep(stepSpring,dt,dt,force,9.8,13.4);
    }else if(impactSpring.q||stepSpring.q){
      impactSpring.x=impactSpring.q=stepSpring.x=stepSpring.q=flinch=pushOff=0
    }
    deflect+=(hitSide-deflect)*(1-Math.exp(-dt*37));
    const shudder=(flinch*.95+hit*.123)*alive,
      buckle=Math.max(-.1,Math.min(.66,pushOff))*free,
      lateral=deflect*shudder;
    react+=(lateral-react)*(1-Math.exp(-dt*17));
    const re=sat(s.reload||0),rePose=ramp(re,0,.18)*(1-ramp(re,.79,1))*alive,
      reach=ramp(re,.068,.227)*(1-ramp(re,pump?.8:.69,pump?.94:.805))*alive,
      remove=ramp(re,.238,.39)*(1-ramp(re,.565,.688))*alive,
      catchBolt=pump?0:ramp(re,.695,.79)*(1-ramp(re,.835,.943))*alive;
    // Carry momentum into the new local frame. Turning to face sideways
    // while still moving straight must not produce a braking impulse.
    const oldVx=dyCos*vx-dySin*vz,oldVz=dySin*vx+dyCos*vz,oldSpeed=pace;
    const desiredX=-(s.strafe||0),desiredZ=s.walk||0;
    vx=oldVx+(desiredX-oldVx)*eff;vz=oldVz+(desiredZ-oldVz)*eff;
    // A direction change loads the outside leg. A backwards step alone
    // isn't a stop. Use the loss in total speed to measure braking.
    pace=Math.hypot(vx,vz);
    const invDt=1/Math.max(.0083,dt),deltaSpeed=(vz-oldVz)*invDt;
    drive+=(Math.max(-1,Math.min(1,deltaSpeed*.039))*free-drive)*(1-Math.exp(-dt*13));
    sideDrive+=(Math.max(-1,Math.min(1,(vx-oldVx)*invDt*.045))*free-sideDrive)*eff;
    brake+=(sat((oldSpeed-pace)*invDt*.04)*free-brake)*(1-Math.exp(-dt*16));
    // A hard reversal is a loaded cut, even if the controller passes
    // through zero between two simulation samples.
    const reversing=oldVx*desiredX+oldVz*desiredZ<-.32&&oldSpeed>.45;
    if(reversing&&free>.93)transfer=Math.min(1,transfer+dt*25);
    else if(transfer>0)transfer=Math.max(0,transfer-dt*4.7);
    stagger+=((hit>0?hitSide*hit:0)-stagger)*(1-Math.exp(-dt*14));
    braced=Math.max(fire,braced*Math.exp(-3.2*dt));
    const aimGoal=+(!!s.focus||fire>.05||braced>.13);
    aim=dt?aim+(aimGoal-aim)*(1-Math.exp(-dt*(aimGoal?21:9))):aimGoal;
    shouldering=dt?shouldering+(aim-shouldering)*(1-Math.exp(-dt*(compact?28:bolt?18:23))):aim;
    if(inspect)turn=0;
    turnLag+=(turn-turnLag)*(1-Math.exp(-dt*9));
    // A cycle runs from one left heel strike to the next. The player's
    // movement clock is shared by both cameras, footfalls and the echo.
    const speed=pace,weight=ramp(speed,.035,.63)*free,
      run=ramp(speed,1.82,4.26)*free,
      // The trunk trails a change in direction. The next footfall already
      // aims along the new path so the stance remains square on a bend.
      steer=ramp(Math.abs(turn),.06,.42)*weight*(1-transfer),
      footX=vx+(desiredX-vx)*steer,footZ=vz+(desiredZ-vz)*steer,
      footSpeed=steer?Math.hypot(footX,footZ):speed,
      ux=footX/Math.max(footSpeed,.001),uz=footZ/Math.max(footSpeed,.001),lateralSpeed=Math.abs(ux),
      stride=strideMeters(speed,lateralSpeed,c);
    surge+=(sat(s.sprint??ramp(speed,5.4,7.94))-surge)*(1-Math.exp(-dt*19));
    const sprint=surge*weight,
      // Limit stride across the body. Blend changes in contact length
      // through a turn so the airborne foot follows one continuous arc.
      spanGoal=Math.min(.916-.048*run+.036*sprint-.098*Math.max(0,-uz),(.354+.021*run)/Math.max(.1,lateralSpeed));
    supportSpan+=supportSpan?(spanGoal-supportSpan)*eff:spanGoal;
    const span=supportSpan,
      contact=Math.min(.601-.116*run,span/Math.max(.1,stride));
    phase=Number.isFinite(s.gait)?s.gait%1:(phase+dt*speed*free/Math.max(.1,stride))%1;
    // The movement clock stops with the player. Finish the last step in
    // world space, catching the trailing foot before unweighting the lead.
    const cy=Math.cos(yaw),sy=Math.sin(yaw);
    const moveX=prevX-root.position.x,moveZ=prevZ-root.position.z,
      previousX=moveX*cy-moveZ*sy,previousZ=moveZ*cy+moveX*sy,
      continuous=Math.abs(moveX)+Math.abs(moveZ)<1.45;
    if(!continuous){
      soles[0].held=soles[1].held=false;stepping=false
    }
    if(speed>1.1&&free>.96&&settle===1)stepping=true;
    if(!s.pin||free<.94||dt>.12||inspect||!continuous){
      settle=1;
      if(free<.94)stepping=false
    }else if(stepping&&speed<.91&&dt>0){
      stepping=false;settle=0;
      const cyPrev=Math.cos(yaw-deltaYaw),syPrev=Math.sin(yaw-deltaYaw);
      planted=b[9].position.y<=b[12].position.y?0:1;
      for(let i=0;i<2;i++){
        const pin=soles[i],foot=b[9+i*3],p=foot.position;
        pin.stopX=prevX+cyPrev*p.x+syPrev*p.z;
        pin.stopZ=prevZ+cyPrev*p.z-syPrev*p.x;
        pin.stopY=p.y;pin.stopPitch=foot.rotation.x;pin.stopYaw=foot.rotation.y+yaw-deltaYaw;
        pin.held=false;pin.sx=pin.sz=pin.angleLag=0
      }
    }
    // If the player accelerates again mid-step, continue easing out of
    // the plant. Cancelling it outright teleports the boot to the new arc.
    settle=Math.min(1,settle+dt*(3.6+3.9*ramp(speed,.8,2.8)));
    prevX=root.position.x;prevZ=root.position.z;
    // During a stationary turn plant one boot, then pick up the other.
    // The inspection turntable rotates the model without driving this motion.
    const pivot=free*(1-ramp(speed,.13,.83))*(inspect?0:1)*ramp(settle,.64,1);
    const angL=Math.atan2(Math.sin(leftYaw-yaw),Math.cos(leftYaw-yaw));
    const angR=Math.atan2(Math.sin(rightYaw-yaw),Math.cos(rightYaw-yaw));
    if(pivot<.15){leftYaw=rightYaw=yaw;swingFoot=0;pivotProgress=1}
    else if(!swingFoot&&Math.max(Math.abs(angL),Math.abs(angR))>.33){
      swingFoot=Math.abs(angL-angR)<.004?(angL<0?1:-1):(Math.abs(angL)>Math.abs(angR)?-1:1);
      pivotFrom=swingFoot<0?leftYaw:rightYaw;
      pivotProgress=0
    }
    let footL=Math.max(-.57,Math.min(.57,angL)),footR=Math.max(-.57,Math.min(.57,angR));
    pivotProgress=Math.min(1,pivotProgress+dt*(6+Math.abs(turn)*3.6));
    const pickUp=pivot*pivotProgress*(1-pivotProgress)*.226;
    if(swingFoot){
      // Swing from one fixed contact angle. Multiplying the previous
      // angle on every frame made high-refresh screens turn much faster.
      const a=pivotFrom-yaw,facing=Math.max(-.57,Math.min(.57,Math.atan2(Math.sin(a),Math.cos(a))));
      const travel=ramp(pivotProgress,.04,.96),target=.11*turnLag;
      if(swingFoot<0)footL=facing+(target-facing)*travel;
      else footR=facing+(target-facing)*travel
    }
    if(pivotProgress===1)swingFoot=0;
    if(pivot>=.15){leftYaw=yaw+footL;rightYaw=yaw+footR}
    const hipLag=(footL+footR)*.42*pivot;
    // On the first shot the stock starts rising before the shoulder
    // catches its weight. The firing hand takes up the slack in between.
    const brace=Math.max(shouldering,aim*(1.+.36*(1.-aim))*ramp(braced,.08,.55)),
      mount=sat((aim-shouldering)*3.3)*alive*(1-rePose)*(1-lowered),
      carved=(.72*shouldering+.28*brace)*alive*(1-rePose)*(1-lowered),scanAngle=(1-aim)*Math.sin(t*1.37+seed)*(inspect?.028:.27-.215*weight)*alive*(1-rePose);
    drift+=(ux*weight-drift)*(1-Math.exp(-10*dt));
    const cycle=phase*TAU,swing=Math.sin(cycle)*weight,
      twist=Math.cos(cycle+.24)*weight*uz,
      // Mid-stance belongs to one leg, not the two-legged vertical bob.
      // Reverse this shift in the following half-cycle, even on a strafe.
      counter=cycle-Math.PI*contact,load=Math.cos(counter)*weight,
      catchStep=weight*Math.sin(2*counter),push=Math.cos(2*counter)*weight,
      onFoot=(phase%.5)/contact,
      compress=onFoot<1?4*onFoot*(1-onFoot)*run*weight:0;
    compression+=(compress-compression)*(1-Math.exp(-dt*31));
    // The pelvis drives the stride. Shoulders follow with the delay of
    // the carried load. The head stays level while the torso banks.
    shoulderTwist+=(twist-shoulderTwist)*(1-Math.exp(-dt*(compact?32:bolt?23:27)));
    forwardBias+=(uz*weight-forwardBias)*eff;
    // Suspend the mass over the outside knee on a fast cut. Start
    // loading the stance before the arm reaches the end of a dash.
    carrySide+=((.45*sideDrive+.55*turnLag*forwardBias*run)*free-carrySide)*(1-Math.exp(-dt*12));
    const effort=surge+.45*run;
    exhale+=(effort-exhale)*(1-Math.exp(-dt*(effort>exhale?3.2:1.06)));
    const cut=ramp(transfer,0,1)*free,bankTurn=turnLag*run*forwardBias,
      pivotPressure=carrySide*weight,
      still=(1-weight)*free,
      restShift=still*(1-carved)*(1-rePose)*Math.sin(t*1.08+seed)*.012,
      braceLoad=still*carved, pulse=alive*exhale*Math.sin(t*5.12+seed),
      pivotLoad=pickUp*swingFoot,
      shoulderBeat=.38*twist+.62*shoulderTwist;
    const slideIn=Math.max(0,glide-skid)*alive,slideOut=Math.max(0,skid-glide)*alive,
      shoulderLoad=shoulderPressure*carved,
      handoff=(planted?1:-1)*(settle<1?Math.sin(settle*TAU)*.022:0),
      lookDown=ramp(re,.04,.29)*(1-ramp(re,.55,.79))*alive,
      breath=Math.sin(2.8*t+seed)*alive*(1-.5*weight)*(1-.6*carved),
      lean=.093+.095*carved+.016*pulse+.112*buckle+.078*drive+.023*run*catchStep+.019*compression-.025*brake+(.093*run+.115*sprint)*forwardBias+.048*cut+c*.14+.069*drop-pitch*.38-.073*absorb+.04*shoulderLoad-shudder*.23+.075*rePose-.24*slidePose+.21*slideIn+.36*slideOut+.32*vault+.062*air+.086*landing+.015*breath,
      // Walk over a nearly straight planted leg. Running compresses the
      // support leg instead, raising the body during the aerial phase.
      hip=.934+.004*breath-.031*braceLoad-.086*buckle-.026*Math.abs(pivotPressure)-.046*brake-.017*carved-.025*Math.abs(drive)-.016*Math.abs(bankingPose)-.048*weight+push*(.025-.046*run-.008*sprint)-.036*run-.017*compression-.029*lateralSpeed*weight-.01*Math.abs(sideDrive)-c*.367-.009*hit-.064*d-.629*slidePose-.079*landing+.037*vault-.009*shoulderLoad-.026*cut-.36*pickUp-.009*Math.abs(turn)*free,
      side=-(.043-.019*run+.018*lateralSpeed)*mobility*load+.039*stagger-.46*pivotLoad+.017*react+.055*buckle*deflect-.036*pivotPressure+restShift+.022*drift*free-.017*bankingPose+.074*slidePose*slideSide-.025*sideDrive+handoff+.016*lookDown+.021*bankTurn;
    // Collapse: the pelvis drops first, then torso, head and loose hand settle
    // separately. Impact bounce decays to the same pose at any frame rate.
    if(f&&!falling){
      // Retain the contact point of the trailing boot. A falling operator
      // first sinks over that leg, then turns and releases the other knee.
      heelStart[0].copy(b[9].position);heelStart[1].copy(b[12].position);
      loadedFoot=heelStart[0].y<=heelStart[1].y?0:1;
      fallSide=Math.max(-1,Math.min(1,.42*Math.sin(seed)+.72*hitSide+.16*drift));
      settlingRate=.77+.073*Math.abs(fallSide);
    }
    falling=!!f;
    const tumble=Math.sin(Math.PI*f),roll=fallSide,
      rebound=Math.sin(Math.PI*sat((f-.79)/.159)),fallYaw=roll*.43,
      fold=Math.sin(Math.PI*sat(f/.78)),slack=ramp(f,.18,.94);
    rig.position.y=packSupport*d+.047*rebound+.016*fold;
    rig.rotation.set(-d*1.536+.052*rebound+.071*fold,fallYaw*d,
      .081*d*Math.cos(seed)+.24*tumble*roll,'YXZ');
    if(falling){
      fallInv.copy(rig.quaternion).invert();
      fallGround.set(0,1,0).applyQuaternion(fallInv)
    }
    const pelvis=b[0],chest=b[1],head=b[2],gun=b[13],support=b[14],magazine=b[15];
    pelvis.position.set(side,hip-.211*fold,-.144*c-.062*fold+(.200-packSupport)*d-.037*buckle+.027*braceLoad-.08*slidePose-.054*brake+.022*drive);
    pelvis.rotation.set(.07*c-.21*slidePose+.19*vault+.024*compression,
      -.09+hipLag+(.126+.084*run)*twist+.34*drift*free-.065*turn*alive-.31*slidePose*slideSide+.24*vault,
      -.057*load+.038*stagger-.11*pivotPressure+.075*buckle*deflect+.14*tumble+.14*slidePose*slideSide-.033*sideDrive);
    chest.position.set(side-.029*bankingPose+.027*lateral+.018*pivotPressure+.01*load+.011*sideDrive,
      hip+.149-.186*fold+.004*pulse-.006*catchStep-.011*absorb,
      -.14*c+.013-.024*fold-.115*slidePose+.025*vault-.044*brake-.026*absorb+.022*shoulderLoad+.012*drive+.043*braceLoad-.035*shudder);
    chest.rotation.set(lean+.217*fold-.174*d,
      -.28-.072*carved+.22*hipLag-(.086+.111*run-.057*carved)*shoulderBeat-.081*stagger-.041*absorb+.081*turn*alive-.064*turnLag*free+.195*lateral+.16*d+.138*rePose,
      .029*swing-.144*lateral-.091*pivotPressure-.067*drift*free-.046*turn*free-.089*bankTurn+.34*pivotLoad-.052*sideDrive+.18*fold*roll+.139*bankingPose+.173*slidePose*slideSide-.201*vault-.053*lowered,'YXZ');
    // Shoulder pivot: the bag swings against the direction of acceleration.
    // Each boot compresses the load before the next stride or landing.
    const pack=b[17],mass=loadMass*alive,heavy=1-Math.exp(-dt*14/loadMass),
      slackMotion=(1-.42*carved)*mass;
    packSwing+=((shoulderBeat*(.045+.03*sprint)-.108*turn-.064*sideDrive-.036*bankingPose)*slackMotion-packSwing)*heavy;
    packHeave+=((.016*push-.012*compression-.044*landing-.012*absorb+.003*breath)*mass-packHeave)*heavy;
    packTilt+=((.072*drive-.067*brake+.054*catchStep+.042*sprint+.066*vault-.089*landing)*slackMotion-packTilt)*heavy;
    packImpact+=((.061*shudder+.046*absorb+.017*kick)*mass-packImpact)*eff;
    hinge(pack,chest,strapAxis,packTilt-packImpact,packSwing+.043*stagger,.44*packSwing+.039*load*slackMotion);
    pack.position.y+=packHeave;
    if(radio){
      whip+=((.126*swing+.22*turnLag-.17*bankTurn+.11*absorb-.24*shudder*hitSide)*alive-whip)*(1-Math.exp(-dt*11));
      hinge(b[18],pack,antennaAxis,-.63*packTilt-.107*sprint-.12*drive+.1*landing,0,whip)
    }
    head.position.set(-.016-.064*carved,.546-(bolt?.032:.044)*carved,.064+.042*carved-(packSupport-.108)*d+.042*rebound).applyQuaternion(chest.quaternion).add(chest.position);
    if(falling){
      const floor=helmetSupport-rig.position.y-fallGround.dot(head.position);
      if(floor>0)head.position.addScaledVector(fallGround,floor)
    }
    // Stabilise the gaze while the spine absorbs each footfall. Check
    // the well during insertion, then look up before the weapon settles.
    head.position.y-=push*(.015-.034*run)-.009*compression-.004*catchStep;
    head.position.x+=.007*load-.009*sideDrive+.012*lookDown;
    head.rotation.set(-pitch*(.81-.32*lookDown)+.11+run*.044-.21*shudder-.38*d+.105*rePose+.225*lookDown-.145*vault+.148*slidePose+.104*rebound-.045*absorb,
      .019*swing+.72*d*roll+scanAngle+.23*turn*alive+.121*lookDown,
      .032+.128*carved+.014*swing+.36*d-.139*lateral+.061*react+.075*bankingPose-.067*slidePose*slideSide-.069*lookDown,'YXZ');
    if(b[16]){
      const eyes=b[16];
      eyes.position.copy(head.position);eyes.quaternion.copy(head.quaternion);
      const blink=(t+seed)%3.91;
      eyes.scale.y=.033+.967*Math.max(0,1-ramp(blink,3.717,3.783)+ramp(blink,3.79,3.91))*(1-ramp(f,.05,.41));
    }
    const ready=alive*(1-brace)*(1-rePose),carry=ready*sprint;
    // The receiver follows the operator's gaze. A long barrel takes
    // a fraction longer to settle than the compact weapon.
    const weightBias=(.92+.26*bolt+.16*pump-.17*compact),
      inertia=weightBias*alive*(1-.75*carved)*(1-rePose),delay=(1-Math.exp(-dt*25/weightBias)),panRate=Math.max(-1,Math.min(1,(pitch-previousPitch)*invDt*.21));
    previousPitch=pitch;
    stockPitch+=((panRate*.066+.019*catchStep-.041*landing+.025*push)*inertia-stockPitch)*delay;
    stockYaw+=((-.09*turn+.033*sideDrive+.021*load-.016*stagger)*inertia-stockYaw)*delay;
    const dip=(inspect?.41:.24)+.11*run+.156*sprint,holster=lowered*alive;
    // In a dash the off hand is free to counterbalance. On slowing it
    // catches the handguard ahead of the final lift to the cheek.
    const release=sprint*(1-aim)*(1-rePose)*(1-holster)*free;
    loose+=(release-loose)*(1-Math.exp(-dt*(release>loose?12:29)));
    const pumpArm=ramp(loose,.04,.96)*(1-vault)*(1-rePose)*(1-shouldering);
    // Anchor the butt to the firing shoulder. The stock stays seated as
    // the torso rolls into cover. The support elbow takes up the pitch.
    const sweep=ramp(re,.334,.486)*(1-ramp(re,.511,.611))*alive,
      shell=(re*4)%1,pushShell=pump?reach*ramp(shell,.2,.51)*(1-ramp(shell,.63,.91)):0,
      seat=pump?pushShell*.46:Math.sin(Math.PI*ramp(re,.662,.731))*alive,
      tuck=1-.78*carved;
    gun.position.set((female?-.124:-.138)+.018*carved,
      .343+.052*carved-.022*holster,.122-.034*carved).applyQuaternion(chest.quaternion).add(chest.position);
    gun.position.z-=.033*kick+.046*ready*run;
    gun.position.z+=.039*twist*pumpArm-.016*drive*tuck+.022*carved*pitch;
    gun.position.y+=.012*catchStep*ready+.006*kick+.012*seat-.021*drop+.009*compression*carved+.019*sweep;
    gun.position.x-=.044*pumpArm+.007*kick+.017*sideDrive*tuck+.016*mount;
    gun.position.x-=.275*d-.043*rePose;gun.position.y-=.243*d+.086*rePose;gun.position.z-=.207*d+.022*rePose;
    gun.position.x-=.047*vault+.009*rack+.044*holster;
    gun.position.y-=.048*vault+.081*holster+.033*air+.016*rack;
    gun.position.y-=carry*(.041+.013*push+.012*shoulderBeat);
    gun.position.x+=carry*(.026*swing+.005);
    gun.rotation.set(stockPitch-pitch*(1-.69*rePose-.48*holster)-.119*kick+.009*breath+.025*push*tuck+dip*ready-.29*shudder-.092*d-.16*rePose+.034*catchBolt-.032*seat+.23*vault+.53*holster+.066*air-.051*rack+.047*carry*shoulderBeat,
      stockYaw+(.043-.034*carved)*swing+(.42-.102*shoulderBeat)*carry-.041*drive*tuck+.094*lateral-1.58*d+.273*rePose+.058*sweep-.064*turn*tuck*alive+.018*kick+.23*vault+.39*holster+(inspect?.34:0),
      -.16*run*ready-.103*mount-(.188+.068*swing)*carry+.167*lateral+.077*react-1.36*d+(pump?.82:.56)*rePose+.082*sweep-.042*seat+.046*absorb+.21*vault+.081*bankingPose+.25*slidePose*slideSide+.44*holster,'YXZ');
    // Lowering a long gun on a steep slope can overextend the support
    // arm. Let the rifle follow the hand before the elbow locks straight.
    const grip=.421-.092*rack;
    if(pumpArm<.99&&vault<.01&&alive>.99){
      start.set(female?.209:.225,.338,.009).applyQuaternion(chest.quaternion).add(chest.position);
      delta.set(.036,-.063,grip).applyQuaternion(gun.quaternion).add(gun.position).sub(start);
      if(delta.lengthSq()>.553*.553){
        const distance=delta.length(),over=distance-.553;
        gun.position.addScaledVector(delta,-over*over/((over+.041)*distance)*(1-pumpArm));
      }
    }
    // Let the side of the receiver settle flat. The magazine projects
    // past it, so roll the weapon outwards before lowering the firing wrist.
    if(falling){
      const h=fallGround.dot(gun.position)+rig.position.y;
      const tip=ramp(f,.43,.846);
      palmQ.setFromAxisAngle(rotY,fallYaw-1.61+.17*roll);
      palmQ.multiply(flatQ.setFromAxisAngle(rotZ,1.51)).premultiply(fallInv);
      gun.quaternion.slerp(palmQ,tip);
      gun.position.addScaledVector(fallGround,(.083+.035*rebound-h)*tip)
    }
    // Resolve gravity in the rifle frame, including the relative swing
    // of the sling during a stop, a lateral cut, or an abrupt muzzle rise.
    const webbing=b[20];
    webbing.quaternion.copy(gun.quaternion);webbing.position.copy(gun.position);
    if(!farMesh.visible||player){
      const follow=1-Math.exp(-dt*9.2);
      slingAxis.set(0,-1,0).applyQuaternion(palmQ.copy(gun.quaternion).invert());
      strapSide+=((Math.min(.042,slingAxis.x*.094-.055*turnLag-.056*carrySide+.018*shoulderBeat+.04*react))-strapSide)*follow;
      strapSwing+=((slingAxis.z*.114-.049*drive+.064*brake+.042*absorb+.028*catchStep)-strapSwing)*follow;
      strapLift+=((.112*(1+slingAxis.y)+.025*compression-.024*push+.014*kick+.044*landing)-strapLift)*follow;
      delta.set(strapSide,strapLift,strapSwing).applyQuaternion(gun.quaternion);
      webbing.position.add(delta);
      if(falling)webbing.position.addScaledVector(fallGround,.078*d)
    }
    const boltPart=b[19],opening=bolt?ramp(shotAge,.078,.161)*(1-ramp(shotAge,.238,.327)):
      pump?rack:ramp(shotAge,0,.024)*(1-ramp(shotAge,.039,.071));
    const retract=Math.max(opening,catchBolt*ramp(re,.739,.821)*(1-ramp(re,.825,.9)));
    boltPart.quaternion.copy(gun.quaternion);
    boltPart.position.set(0,0,-.045*retract).applyQuaternion(gun.quaternion).add(gun.position);
    // Drop straight out of the well first, then sweep towards the carrier.
    // The glove pivots about its grip, so canting the receiver cannot pull
    // the magazine free of the fingers. Shotguns keep the pump on its rail.
    const rock=sweep*Math.sin((re-.47)*11);
    if(pump)magOffset.set(0,0,-.092*rack);
    else magOffset.set(.083*sweep+.021*rock,-.152*remove-.069*sweep+.006*seat,-.141*sweep+.019*rock);
    magOffset.applyQuaternion(gun.quaternion);
    magazine.position.copy(gun.position).add(magOffset);
    magazine.quaternion.copy(gun.quaternion);
    if(!pump&&sweep>0){
      // Curl the wrist toward the carrier only after clearing the well.
      // Rotate about the held magazine, not the stock's remote origin.
      const hold=bolt?-.077:-.101;
      magazine.quaternion.multiply(palmQ.setFromAxisAngle(rotZ,.48*rock));
      magazine.quaternion.multiply(palmQ.setFromAxisAngle(rotX,-.39*sweep+.18*rock));
      magOffset.set(.032,hold,.267).applyQuaternion(gun.quaternion);
      magazine.position.add(magOffset);
      magOffset.set(.032,hold,.267).applyQuaternion(magazine.quaternion);
      magazine.position.sub(magOffset)
    }
    if(reach>0){
      if(pump){
        const cycle=1-ramp(shell,.15,.53)+ramp(shell,.72,1);
        magCenter.set(.034+.08*cycle,-.097-.126*cycle+.011*pushShell,.26-.075*cycle+.026*pushShell);
      }else magCenter.set(.032,bolt?-.077:-.101,.267);
      magCenter.applyQuaternion(magazine.quaternion).add(magazine.position);
    }
    if(catchBolt>0){
      handle.set(.081,-.025,.244-.045*retract).applyQuaternion(gun.quaternion).add(gun.position);
    }
    // At full sprint the free arm swings from the shoulder. Derive
    // the palm from the two segment lengths so the elbow can trail
    // behind the vest, then fold as the forearm swings forward.
    let upperSin=0,upperCos=1,forearm=0;
    if(pumpArm>.001){
      const beat=Math.cos(cycle+.14),upper=-.34+.69*beat;
      upperSin=Math.sin(upper);upperCos=Math.cos(upper);
      forearm=-.05+.83*beat+.19*swing
    }
    const grounded=s.pin&&continuous&&dt>0&&dt<.12&&free>.73&&weight>.58&&settle===1,
      balanced=grounded&&Math.abs((s.walk||0)**2+(s.strafe||0)**2-speed*speed)<.49*speed*speed;
    for(let i=0;i<2;i++){
      const a=i===0?-1:1,h=(phase+i*.5)%1,swingTime=sat((h-contact)/(1-contact)),
        foot=b[9+3*i],offset=.134+.15*c+.13*d;
      // During stance, the ankle moves against the direction of travel.
      // A Hermite recovery lets the heel trail before the knee drives through.
      const u=swingTime,arc=Math.sin(Math.PI*u),lift=arc*weight,
        // The heel folds up behind the hip, then the shin swings ahead.
        // Both corrections reach zero velocity at toe-off and landing.
        recovery=arc*arc*run*(1-lateralSpeed)*weight,
        travel=weight*(stride*(.46*contact-Math.min(h,contact)+contact*ramp(u,0,1))-
          Math.min(1.17,stride*(1-contact))*u*(1-u)*(1-2*u))+
          recovery*(.12+.091*sprint)*(u-.39),
        forward=Math.max(0,uz),reverse=Math.max(0,-uz),
        heel=(1-ramp(h,0,contact*.24))+ramp(u,.72,1),
        toe=ramp(h,contact*.63,contact)*(1-ramp(u,.17,.64)),
        tilt=weight*((forward+.13*lateralSpeed)*((.42+.24*run)*toe-(.204-.096*run)*heel)
          +reverse*(.34*heel-.165*toe)+arc*(.35*run+.12)*(1-u))+
          recovery*forward*(.41-.71*u),
        // Rotate around a grounded toe or heel instead of through the floor.
        pivotZ=tilt<0?-.092:.197,flex=Math.cos(tilt),sine=Math.sin(tilt),
        rollAlong=.106*sine+pivotZ*(1-flex),heading=.13*a+.34*drift*free,
        separation=.15+.019*c+.079*d+weight*(-.038+.435*span*lateralSpeed),
        reachX=separation+a*(ux*travel+Math.sin(heading)*rollAlong),
        // Keep each foot on its own side through a diagonal change of lead.
        ankleX=reachX<.089?.089-.031*Math.tanh((.089-reachX)/.031):reachX,
        clearance=lift*(.071+.095*run+.091*sprint+.03*lateralSpeed)*(.98+.39*Math.cos(Math.PI*u))+
          recovery*forward*(.061+.044*sprint)*(1-u);
      const swivel=(i?footR:footL)*pivot,toeUp=a===swingFoot?pickUp:0;
      end.set(a*ankleX,.106*flex+pivotZ*sine+clearance,
        a*(offset*(1-weight)+.068*lateralSpeed*weight)+uz*travel-.031-.136*d+Math.cos(heading)*rollAlong);
      end.z+=d*(-.115-end.z+a*.021)+.081*fold;
      end.x+=a*(.089*fold+.094*d*roll);
      end.y+=fold*(.066+.042*a);
      // Slide on one hip with the lead heel out and the rear knee
      // bent and turned out. The same IK chain tucks both legs over a vault.
      const lead=a===slideSide;
      end.x+=(a*(lead?.144:.211)+.079*ux-end.x)*slidePose+a*(.03*air+.09*vault);
      end.y+=slidePose*(lead?.028:.008)+air*(lead?.221:.132)+vault*(lead?.494:.291);
      end.z+=((lead?.714:.248)-end.z)*slidePose+(lead?.159:-.236)*air+(lead?.274:-.194)*vault;
      if(Math.abs(swivel)>.001){
        const x=end.x,z=end.z;
        const sn=Math.sin(swivel),cs=Math.cos(swivel),gap=a*(x*cs+z*sn);
        // A deeply staggered crouch has a narrower turning radius. Let
        // the boot swivel in place before it would cross the other ankle.
        end.x=a*(gap<.093?.093-.033*Math.tanh((.093-gap)/.033):gap);
        end.z=z*cs-x*sn
      }
      end.y+=toeUp;
      const pin=soles[i];
      let ankleYaw=heading+swivel+.43*d*a-(lead?.11:.7)*slidePose*slideSide+.29*ux*slidePose,
        anklePitch=tilt+.51*d-(lead?.86:.1)*slidePose+.31*air+.42*vault,
        ankleRoll=-.31*a*d+(lead?-.12:.21)*slidePose*slideSide;
      const plant=grounded&&(pin.held||u>0||balanced);
      if(plant&&h<contact){
        // Store the sole's flat reference before the ankle rolls forward.
        // Carry the full correction until toe-off, including the direction
        // of the planted boot as the player rotates over it.
        const tx=end.x-Math.sin(heading)*rollAlong,tz=end.z-Math.cos(heading)*rollAlong;
        if(!pin.held||h<pin.h){
          pin.x=root.position.x+cy*tx+sy*tz;pin.z=root.position.z+cy*tz-sy*tx;
          pin.angle=yaw+heading;pin.held=true
        }
        pin.h=h;
        const wx=pin.x-root.position.x,wz=pin.z-root.position.z;
        const sx=wx*cy-wz*sy-tx,sz=wz*cy+wx*sy-tz;
        const blend=Math.min(1,.16/Math.max(.0001,Math.hypot(sx,sz)));
        pin.sx=sx*blend;pin.sz=sz*blend;
        pin.angleLag=blend*Math.max(-.33,Math.min(.33,Math.atan2(Math.sin(pin.angle-yaw-heading),Math.cos(pin.angle-yaw-heading))));
      }else{
        pin.held=false;
        if(!plant||u>=.32)pin.sx=pin.sz=pin.angleLag=0
      }
      if(plant&&(pin.sx||pin.sz||pin.angleLag)){
        const keep=(1-ramp(u,0,.32))*ramp(free,.73,.986);
        ankleYaw+=keep*pin.angleLag;
        end.x=a*Math.max(.056,a*(end.x+keep*pin.sx+(Math.sin(ankleYaw)-Math.sin(heading))*rollAlong));
        end.z+=keep*pin.sz+(Math.cos(ankleYaw)-Math.cos(heading))*rollAlong;
      }
      if(settle<1){
        const wx=pin.stopX-root.position.x,wz=pin.stopZ-root.position.z,
          x=a*Math.max(.058,a*(wx*cy-wz*sy)),z=wz*cy+wx*sy,
          t=i===planted?ramp(settle,.35,1):ramp(settle,0,.62),
          swing=4*t*(1-t),dx=end.x-x,dz=end.z-z,
          angle=pin.stopYaw-yaw-ankleYaw;
        ankleYaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-t);
        anklePitch=pin.stopPitch+(anklePitch-pin.stopPitch)*t;
        end.x=x+dx*t;end.z=z+dz*t;
        end.y=pin.stopY+(end.y-pin.stopY)*t+swing*Math.min(.056,Math.hypot(dx,dz)*.28);
      }
      if(s.pin&&continuous&&dt>0&&dt<.12&&free>.94&&(transfer>0||settle<1||brake>.23)){
        // During a reversal a new swing target can lie on the opposite
        // side of the body. Keep the travel reachable in this timestep.
        const from=foot.position,x=previousX+dyCos*from.x-dySin*from.z,
          z=previousZ+dySin*from.x+dyCos*from.z,dx=end.x-x,dz=end.z-z,
          step=dt*(5.8+.84*speed),distSq=dx*dx+dz*dz;
        if(distSq>step*step){
          const fraction=step/Math.sqrt(distSq);
          end.x=a*Math.max(.056,a*(x+dx*fraction));end.z=z+dz*fraction;
          end.y=Math.max(end.y,.106+.066*cut*(1-fraction))
        }
      }
      if(slidePose>.001||settle<1){
        // Set the lowest edge on the ground even on a rolled boot.
        const ground=Math.cos(anklePitch)*(.106*Math.cos(ankleRoll)+.055*Math.abs(Math.sin(ankleRoll)))+
          Math.sin(anklePitch)*(anklePitch<0?-.092:.197);
        end.y=Math.max(end.y,ground)
      }
      start.set(a*.092,-.01,0).applyQuaternion(pelvis.quaternion).add(pelvis.position);
      // On a sharp cut let the loaded boot yield a little rather than
      // stretching the shin or snapping through a straight knee.
      if(free>.74&&weight>.02){
        const dx=end.x-start.x,dy=end.y-start.y,dz=end.z-start.z,r=dx*dx+dz*dz;
        if(r+dy*dy>.824*.824&&r>.0001){
          const over=r+dy*dy-.824*.824;
          const reach=Math.sqrt(Math.max(0,1-over*over/((over+.025)*r)));
          end.x=start.x+dx*reach;end.z=start.z+dz*reach
        }
      }
      if(falling){
        const loaded=i===loadedFoot,progress=ramp(f,loaded?.27:.073,loaded?.84:settlingRate);
        const bend=loaded?.14+.107*Math.abs(roll):.003;
        end.x+=d*a*(loaded?.033:-.075);
        end.y+=d*(bend-.079);
        end.z-=(loaded?.045:.014)*d;
        ankleRoll+=a*(loaded?-.37:.07)*d;
        anklePitch+=d*(loaded?.09:-.19);
        // Blend back to leg-local space as the shoulder reaches the floor.
        fallWorld.copy(heelStart[i]).sub(rig.position).applyQuaternion(fallInv);
        end.lerp(fallWorld,1-progress);
        foot.rotation.set(anklePitch,ankleYaw,ankleRoll,'YXZ');
        delta.copy(fallGround).applyQuaternion(palmQ.copy(foot.quaternion).invert());
        // Lowest contact on the rounded heel, tread, or outer edge.
        const y=.106*Math.max(0,delta.y)-.109*Math.min(0,delta.y)+
          (delta.z>0?.093:-.196)*delta.z+.056*Math.abs(delta.x);
        const extra=loaded?0:Math.max(0,heelStart[i].y-.106)*(1-progress)+
          .144*4*progress*(1-progress)+.031*rebound;
        end.addScaledVector(fallGround,y+extra-rig.position.y-end.dot(fallGround))
      }else foot.rotation.set(anklePitch,ankleYaw,ankleRoll,'YXZ');
      foot.position.copy(end);
      if(!holo){
        sole.set(0,-.106,.056).applyQuaternion(foot.quaternion).add(end).applyQuaternion(rig.quaternion).add(rig.position);
        const strength=1-ramp(sole.y,.003,.23);
        contactPatch(i*4,sole.x,sole.z,.196*strength,.315*strength,foot.rotation.y+fallYaw*d);
      }
      pole.set(a*(.133+c*.28+vault*.31)+drift*.34*free-(lead?0:.69*slidePose*slideSide)+.083*sideDrive+.09*turn*free+.152*pivotPressure+.21*deflect*buckle,
        -.04+slidePose+.38*vault,1);
      if(falling)pole.x+=a*(i===loadedFoot?.85:.64)*d;
      solve(7+3*i,.423,.419);
      // The firing shoulder yields under the stock. The opposite side
      // reaches forward as the supporting hand receives the handguard.
      const give=i?-.014*mount:.021*absorb+.012*kick;
      start.set(a*(female?.209:.225),.338+.016*mount-.28*give,.009-give)
        .applyQuaternion(chest.quaternion).add(chest.position);
      end.set(i?.036:-.03,i?-.063:-.069,i?grip:.201).applyQuaternion(gun.quaternion).add(gun.position);
      if(i){
        if(reach>0){
          end.lerp(magCenter,reach);
          end.x+=.208*reach*(1-reach);
          end.y-=.147*reach*(1-reach);
        }
        if(catchBolt>0)end.lerp(handle,catchBolt);
        if(pumpArm>.001){
          end.x+=pumpArm*(start.x+.034-.094*upperSin-end.x);
          end.y+=pumpArm*(start.y-.299*upperCos+.293*Math.sin(forearm)-end.y);
          end.z+=pumpArm*(start.z+.299*upperSin+.293*Math.cos(forearm)-end.z)
        }
        if(vault>0){
          end.x+=(.316-end.x)*vault;end.y+=(hip+.047-end.y)*vault;end.z+=(.307-end.z)*vault;
        }

        end.x+=(.58+.124*roll-end.x)*slack;end.z+=(-.145-end.z)*slack;end.y+=(.928+.094*roll-end.y)*slack;
        if(falling){
          const height=rig.position.y+fallGround.dot(end);
          end.addScaledVector(fallGround,(.083+.037*rebound-height)*ramp(f,.53,.84))
        }
        // Keep the wrist inside its two-link reach while loosening the grip.
        if(falling){
          delta.subVectors(end,start);
          if(delta.lengthSq()>.590*.590)end.copy(start).addScaledVector(delta,.590/delta.length())
        }
        support.quaternion.copy(magazine.quaternion);
        if(reach>0)support.quaternion.multiply(palmQ.setFromAxisAngle(rotX,(pump?.42:1.35)*reach));
        if(catchBolt>0)support.quaternion.multiply(palmQ.setFromAxisAngle(rotZ,.67*catchBolt));
        if(pumpArm>.001){
          palmQ.setFromAxisAngle(rotY,-.23);
          support.quaternion.slerp(palmQ,pumpArm);
          support.quaternion.multiply(palmQ.setFromAxisAngle(rotX,(-.15-forearm)*pumpArm));
          support.quaternion.multiply(palmQ.setFromAxisAngle(rotZ,-.52*pumpArm))
        }
        if(slack>0)support.quaternion.multiply(palmQ.setFromAxisAngle(rotY,-.91*slack));
        if(slack+vault>0)support.quaternion.multiply(palmQ.setFromAxisAngle(rotZ,-.62*slack-.59*vault));
        support.position.set(-.036,.063,-.421).applyQuaternion(support.quaternion).add(end);
      }
      // Tuck both elbows under the stock in a braced crouch. The lead
      // elbow opens out to clear the vest during the exchange.
      const flare=i?.42+.32*reach+.09*catchBolt-.19*pumpArm-.12*carved:
        .74-.34*carved+.21*holster+.14*absorb+.11*rePose;
      pole.set(a*(flare-.08*c)-.08*carry*swing+.09*react,-1,-.32-.14*c+.42*d+.18*a*carry*twist);
      if(i&&pumpArm>.001){
        pole.x+=(.228-pole.x)*pumpArm;
        pole.y+=(-upperCos-pole.y)*pumpArm;
        pole.z+=(upperSin-pole.z)*pumpArm
      }
      solve(3+2*i,.306,.302);
    }
    if(!holo){
      contactPatch(8,side-Math.sin(fallYaw*d)*.82*d,-Math.cos(fallYaw*d)*.82*d+.15*slidePose,.57+.11*weight+.16*d,.65+.74*d,fallYaw*d);
      soleVertices.needsUpdate=true;
    }
    clock.value=t;flashEnergy.value=fire*fire;mat.emissive.setRGB(.085*hit*hit,.021*hit,.008*hit);
    if(scan)scan.visible=!!s.echo&&f<.65;
    flame.visible=fire>.4;
    if(flame.visible){
      const size=.25+fire*.47;
      flame.scale.set(size,size,1);flame.material.rotation=fire*2.79+seed;flame.material.opacity=fire;
    }
  }
  setRegion(0,false);update(0,{});return {root,update,muzzle,setRegion,person};
}
