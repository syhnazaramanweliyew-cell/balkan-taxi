// Balkan Taxi: täze 3D karta stili
(function(){
 function build3DStyle(dark){
  const c=dark?{bg:"#0f1420",res:"#171e2d",soc:"#2a2438",ind:"#1c2029",park:"#173d2b",water:"#10385c",
    road:"#56627d",main:"#c9962e",case:"#05070b",b1:"#39496b",b2:"#4f6594",b3:"#7390c4",edge:"#7d93bd",
    txt:"#f8fafc",sub:"#cbd5e1",halo:"#070a10",poi:"#93c5fd",qtr:"#facc15"}
   :{bg:"#e9edf2",res:"#f3efe6",soc:"#f6e3e3",ind:"#e2e3e8",park:"#bfe5bd",water:"#96c9f2",
    road:"#ffffff",main:"#ffd166",case:"#9aa8bc",b1:"#d8cfc0",b2:"#c4b7a3",b3:"#a99a84",edge:"#8f826e",
    txt:"#0f172a",sub:"#334155",halo:"#ffffff",poi:"#1d4ed8",qtr:"#9a3412"};
  const om="openmaptiles",name=["coalesce",["get","name:tk"],["get","name:latin"],["get","name"]];
  const big=["in","class","primary","secondary","tertiary","trunk","motorway"];
  const small=["in","class","minor","service","track","path"];
  const w=(a,b,d)=>["interpolate",["exponential",1.5],["zoom"],12,a,15,b,18,d];
  const h=["*",["coalesce",["get","render_height"],6],1.8];
  const line=(id,filter,color,width,extra={})=>({id,type:"line",source:om,"source-layer":"transportation",filter,layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":color,"line-width":width},...extra});
  const fill=(id,layer,color,filter)=>({id,type:"fill",source:om,"source-layer":layer,...(filter?{filter}:{}),paint:{"fill-color":color}});
  const label=(id,layer,color,size,extra={},layout={})=>({id,type:"symbol",source:om,"source-layer":layer,...extra,layout:{"text-field":name,"text-font":["Noto Sans Bold"],"text-size":size,"text-max-width":9,...layout},paint:{"text-color":color,"text-halo-color":c.halo,"text-halo-width":1.8}});
  return {
   version:8,
   sources:{openmaptiles:{type:"vector",url:"https://tiles.openfreemap.org/planet"}},
   glyphs:"https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
   light:{anchor:"viewport",color:"#ffffff",intensity:0.4,position:[1.3,210,40]},
   layers:[
    {id:"bg",type:"background",paint:{"background-color":c.bg}},
    fill("lu-res","landuse",c.res,["in","class","residential","suburb","neighbourhood","quarter"]),
    fill("lu-soc","landuse",c.soc,["in","class","school","hospital","university","college","kindergarten"]),
    fill("lu-ind","landuse",c.ind,["in","class","industrial","commercial","retail","railway"]),
    fill("park","park",c.park),
    fill("grass","landcover",c.park,["in","class","grass","wood"]),
    fill("water","water",c.water),
    line("case-small",small,c.case,w(1.2,8,22),{minzoom:13}),
    line("case-big",big,c.case,w(4,14,36)),
    line("road-small",small,c.road,w(.5,5.5,18),{minzoom:12}),
    line("road-big",big,c.main,w(2.5,10,30)),
    fill("bld-base","building",c.b1),
    {id:"bld-edge",type:"line",source:om,"source-layer":"building",minzoom:14,paint:{"line-color":c.edge,"line-width":1}},
    {id:"buildings-3d",type:"fill-extrusion",source:om,"source-layer":"building",minzoom:13,paint:{
     "fill-extrusion-color":["interpolate",["linear"],["coalesce",["get","render_height"],6],3,c.b1,12,c.b2,30,c.b3],
     "fill-extrusion-height":["interpolate",["linear"],["zoom"],13,0,14,h],
     "fill-extrusion-base":["*",["coalesce",["get","render_min_height"],0],1.8],
     "fill-extrusion-opacity":0.92}},
    label("road-label","transportation_name",c.sub,["interpolate",["linear"],["zoom"],13,11,17,15],{minzoom:13},{"symbol-placement":"line"}),
    label("housenumber","housenumber",c.txt,11,{minzoom:16},{"text-field":["get","housenumber"]}),
    label("poi-label","poi",c.poi,11,{minzoom:14},{"text-offset":[0,0.6]}),
    label("place-quarter","place",c.qtr,["interpolate",["linear"],["zoom"],11,11,16,15],{minzoom:11,filter:["in","class","quarter","neighbourhood","suburb","hamlet","isolated_dwelling"]}),
    label("place-city","place",c.txt,["interpolate",["linear"],["zoom"],6,12,12,18],{maxzoom:15,filter:["in","class","city","town","village"]})
   ]
  };
 }

 const P=window.maplibregl&&maplibregl.Map.prototype;
 if(!P)return;
 const old=P.setStyle;
 P.setStyle=function(style,opt){
  if(style&&style.sources&&style.sources.openmaptiles){
   const bg=style.layers[0].paint["background-color"];
   style=build3DStyle(bg==="#12151c");
  }
  return old.call(this,style,opt);
 };
})();
