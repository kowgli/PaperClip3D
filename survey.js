import * as T from 'three';

export function exploredFraction(game){
 return Math.max(0,Math.min(1,game.foundMatter/game.totalMatter));
}
export function surveyLabel(game){
 const p=exploredFraction(game)*100;
 const value=p===100?'100':p>0&&p<.001?p.toExponential(2):p>99.999?'<100':p.toFixed(3);
 return `Universe explored · ${value}%`;
}

// Fixed coordinates keep the survey recognizable across saves. Use a private
// generator so drawing the map never consumes the simulation's random stream.
export function createSurvey(root){
 let seed=61723;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const spread=()=>random()+random()+random()-1.5;
 const positions=[],params=[],tau=Math.PI*2;
 const add=(x,y,z,size)=>{
  positions.push(x,y,z);
  params.push(Math.hypot(x,y,z)/4.8,size,random());
 };
 // A dense local spiral surrounded by smaller galaxies on curved filaments.
 for(let i=0;i<18500;i++){
  const r=4.18*Math.pow(random(),.81),a=i%4*tau/4+Math.log(1+r*2)*2.9+spread()*.29;
  const fuzz=.07+r*.045;
  add(r*Math.cos(a)+spread()*fuzz,spread()*(.13+.38*Math.exp(-r*2)),r*Math.sin(a)+spread()*fuzz,.7+random()**5*2.8);
 }
 for(let i=0;i<52;i++){
  const a=i*2.4,r=1.1+random()*3.1,cy=spread()*1.75,cx=r*Math.cos(a),cz=r*Math.sin(a),tilt=random()*tau;
  for(let j=0;j<160;j++){
   const d=random()*.36,q=j%2*Math.PI+d*12+spread()*.42;
   add(cx+d*Math.cos(q),cy+d*Math.sin(q)*Math.sin(tilt),cz+d*Math.sin(q)*Math.cos(tilt),.8+random()*1.3);
  }
 }
 // Rank by distance so the dense core and sparse outskirts both track progress.
 const distances=positions.filter((_,i)=>i%3===0).map((_,i)=>params[3*i]).sort((a,b)=>a-b);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('survey',new T.Float32BufferAttribute(params,3));
 const uniforms={radius:{value:0},time:{value:0},traffic:{value:0},scale:{value:1}};
 const material=new T.ShaderMaterial({uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`attribute vec3 survey;
 uniform float radius,time,traffic,scale;
 varying vec3 tint;
 void main(){
  vec4 mv=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mv;
  float d=survey.x;
  float known=1.-smoothstep(radius-.014,radius+.014,d);
  float rim=exp(-abs(d-radius)*78.)*smoothstep(0.,.06,radius);
  float phase=fract(d*3.2-time*.42);
  float wave=pow(phase,10.)*traffic*known;
  float pulse=.8+.2*sin(time*1.6+survey.z*42.);
  vec3 cold=mix(vec3(.08,.19,.42),vec3(.39,.62,.86),survey.z);
  vec3 lit=mix(vec3(.91,.016,.022),vec3(1.,.18,.045),pow(survey.z,5.));
  tint=mix(cold,lit,known)*pulse+vec3(1.,.21,.055)*(rim*.84+wave*.55);
  tint+=vec3(.32,.012,.005)*known*exp(-d*20.);
  gl_PointSize=clamp((survey.y+.52+.5*known+rim)*scale/(-mv.z),1.,8.);
 }`,fragmentShader:`varying vec3 tint;
 void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);
 gl_FragColor=vec4(tint,exp(-3.5*r));}`});
 root.add(new T.Points(geo,material));
 // Discrete survey paths: only send luminous fronts while discovery is active.
 const tracks=[];
 for(let i=0;i<28;i++){
  const angle=i*2.4,lat=spread()*.65;
  for(let j=0;j<34;j++){
   const a=angle+.46*j/34;
   tracks.push(Math.cos(a)*Math.cos(lat),Math.sin(lat),Math.sin(a)*Math.cos(lat));
  }
 }
 const paths=new T.BufferGeometry();paths.setAttribute('position',new T.Float32BufferAttribute(tracks,3));
 paths.setAttribute('step',new T.Float32BufferAttribute(tracks.filter((_,i)=>i%3===0).map((_,i)=>Math.floor(i/34)*.618-(i%34)*.003),1));
 const rays=new T.Points(paths,new T.ShaderMaterial({uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`attribute float step;uniform float radius,time,scale;varying float fade;
 void main(){float f=fract(step+time*.23);vec4 mv=modelViewMatrix*vec4(position*(f*radius*4.8),1.);
 gl_Position=projectionMatrix*mv;gl_PointSize=clamp(2.8*scale/(-mv.z),1.,5.);fade=smoothstep(.12,.65,f)*(.1+.9*pow(1.-mod(float(gl_VertexID),34.)/34.,3.));}`,
 fragmentShader:`varying float fade;void main(){gl_FragColor=vec4(1.,.13,.04,fade);}`}));
 root.add(rays);
 root.rotation.x=.22;
 let previous=-1;
 return (dt,game,height)=>{
  const fraction=exploredFraction(game);
  // The first decades of discovery would otherwise be smaller than a pixel.
  const coverage=.12*Math.log10(1+fraction*1e27)/27+.88*fraction;
  const index=coverage*(distances.length-1),lo=Math.floor(index);
  const reach=fraction===0?-.02:fraction===1?distances.at(-1)+.08:
   T.MathUtils.lerp(distances[lo],distances[Math.min(lo+1,distances.length-1)],index-lo);
  const active=game.probeCount>=1&&game.probeSpeed>0&&game.probeNav>0&&fraction<1;
  if(previous<0||fraction<previous)uniforms.radius.value=reach;
  previous=fraction;
  uniforms.radius.value+=(reach-uniforms.radius.value)*(1-Math.exp(-dt*3));
  uniforms.time.value+=dt*(.7+Math.log2(1+game.probeSpeed)*.17);
  uniforms.traffic.value=active?1:0;
  uniforms.scale.value=height/40;
  rays.visible=active;
  root.rotation.y+=dt*.038;
 };
}
