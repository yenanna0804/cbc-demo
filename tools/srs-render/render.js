const {chromium}=require('playwright');const fs=require('fs');
(async()=>{
const xml=fs.readFileSync('/home/user/cbc-demo/srs/CBC_SRS_so-do.drawio','utf8');
const pages=[...xml.matchAll(/<diagram id="([^"]+)" name="([^"]+)"[^>]*>([\s\S]*?)<\/diagram>/g)].map(m=>({id:m[1],name:m[2],body:m[3].trim()}));
const b=await chromium.launch();const p=await b.newPage({deviceScaleFactor:2,viewport:{width:2400,height:1600}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log('LOG',m.text()));
await p.setContent('<html><head><script>window.mxBasePath="x";window.mxLoadResources=false;window.mxLoadStylesheets=false;</script></head><style>foreignObject > div > div[style*="overflow: hidden"]{width:100%}foreignObject div[style*="overflow: hidden"] > div[style*="display: inline-block"]{display:block !important;width:100% !important;box-sizing:border-box}</style><body style="margin:0;background:#fff"><div id="c" style="position:absolute;left:0;top:0"></div></body></html>');
await p.addScriptTag({path:require.resolve('mxgraph/javascript/mxClient.min.js').replace('/mxgraph/javascript/mxClient.min.js','')+'/mxgraph/javascript/mxClient.min.js'});
await p.evaluate(()=>{
  function er(fn){return function(c,shape,type,pe,unitX,unitY,size,source,sw,filled){
    const nx=unitX*(size+sw+1), ny=unitY*(size+sw+1);
    return function(){fn(c,pe,unitX,unitY,size);};}}
  const S=10;
  mxMarker.addMarker('ERmany',function(c,shape,type,pe,ux,uy,size,source,sw,filled){
    const s=S, px=-uy, py=ux;
    return function(){c.begin();c.moveTo(pe.x+px*s/2,pe.y+py*s/2);c.lineTo(pe.x-ux*s,pe.y-uy*s);c.lineTo(pe.x-px*s/2,pe.y-py*s/2);c.stroke();
    };});
  mxMarker.addMarker('ERmandOne',function(c,shape,type,pe,ux,uy,size,source,sw,filled){
    const s=S, px=-uy, py=ux;
    return function(){[0.6,1.2].forEach(k=>{c.begin();c.moveTo(pe.x-ux*s*k+px*s/2,pe.y-uy*s*k+py*s/2);c.lineTo(pe.x-ux*s*k-px*s/2,pe.y-uy*s*k-py*s/2);c.stroke();});};});
  mxMarker.addMarker('ERzeroToOne',function(c,shape,type,pe,ux,uy,size,source,sw,filled){
    const s=S, px=-uy, py=ux;
    return function(){c.begin();c.moveTo(pe.x-ux*s*0.6+px*s/2,pe.y-uy*s*0.6+py*s/2);c.lineTo(pe.x-ux*s*0.6-px*s/2,pe.y-uy*s*0.6-py*s/2);c.stroke();
      c.begin();c.ellipse(pe.x-ux*s*1.6-s/3,pe.y-uy*s*1.6-s/3,s*2/3,s*2/3);c.setFillColor('#ffffff');c.fillAndStroke();};});
});
for(const [i,pg] of pages.entries()){if(process.env.ONLY&&pg.id!==process.env.ONLY)continue;
  const r=await p.evaluate((body)=>{
    const c=document.getElementById('c');c.innerHTML='';
    const g=new mxGraph(c);const ss=g.getStylesheet();const dv=ss.getDefaultVertexStyle();Object.assign(dv,{fillColor:'#ffffff',strokeColor:'#000000',fontColor:'#000000',fontFamily:'Helvetica',fontSize:12});const de=ss.getDefaultEdgeStyle();Object.assign(de,{strokeColor:'#000000',fontColor:'#000000',labelBackgroundColor:'#ffffff',endArrow:'classic',fontSize:11});ss.putCellStyle('text',{fillColor:'none',strokeColor:'none',align:'left',verticalAlign:'top'});ss.putCellStyle('ellipse',{shape:'ellipse',perimeter:mxPerimeter.EllipsePerimeter});ss.putCellStyle('rhombus',{shape:'rhombus',perimeter:mxPerimeter.RhombusPerimeter});ss.putCellStyle('swimlane',{shape:'swimlane',startSize:23,fontStyle:1});g.setHtmlLabels(true);g.foldingEnabled=false;g.setEnabled(false);
    const doc=mxUtils.parseXml(body);new mxCodec(doc).decode(doc.documentElement,g.getModel());
    g.refresh();const bb=g.getGraphBounds();
    g.view.setTranslate(-bb.x+15,-bb.y+15);
    return {w:Math.ceil(bb.width+30),h:Math.ceil(bb.height+30)};
  },pg.body);
  await p.setViewportSize({width:Math.max(r.w,100),height:Math.max(r.h,100)});
  await p.waitForTimeout(300);
  await p.screenshot({path:`p${i}-${pg.id}.png`,clip:{x:0,y:0,width:r.w,height:r.h}});
  console.log(i,pg.id,pg.name,r.w,r.h);
}
await b.close();})();
