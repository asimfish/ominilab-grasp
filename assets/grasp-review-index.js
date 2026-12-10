(() => {
  "use strict";
  const path="data/gesture-review-v1/index.json?v="+encodeURIComponent(window.OL_BUILD||"1");
  window.graspReviewIndex=fetch(path).then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json();});
  window.graspReviewIndex.catch(()=>{});
  window.graspReviewLink=(row,host)=>{
    window.graspReviewIndex.then(data=>{
      const match=data.runs.find(r=>r.id===row.id && r.side===row.side && r.plan===(row.plan||row.plan_sha256) && (!row.native_sha256||row.native_sha256===r.native));
      if(!match||!host.isConnected)return;
      const link=new URL(location.href);link.searchParams.delete("clip");link.searchParams.set("trial",match.id);link.hash="replay";
      const a=document.createElement("a");a.href=link.href;a.textContent="查看同试次的源模型回放与关键点";host.append(document.createElement("br"),a);
    }).catch(()=>{});
  };
})();
