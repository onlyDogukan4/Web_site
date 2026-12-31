(()=>{function Q(t,a,i=Date.now()){if(!t?.campaign_id||!Array.isArray(a))return null;let n=a.find(l=>String(l.id)===String(t.campaign_id));if(!n)return null;let e=Number(n.percent)||0;return e<=0||e>90||n.start&&i<new Date(n.start+"T00:00:00").getTime()||n.end&&i>new Date(n.end+"T23:59:59").getTime()?null:n}function w(t,a,i,n){let e=Number(t.price)||0,l=Q(t,i,n);l&&(e*=1-Number(l.percent)/100);let s=Number(t.bulk_threshold)||0,r=Number(t.bulk_rate)||0;return s>0&&r>0&&r<=90&&a>=s&&(e*=1-r/100),Math.round(e*100)/100}typeof window<"u"&&(window.asmaliCart||(window.asmaliCart=JSON.parse(localStorage.getItem("cart")||"[]").map(t=>({...t,price:isNaN(parseFloat(t.price))||parseFloat(t.price)<=0?15:parseFloat(t.price)}))));function c(){return typeof window<"u"?window.asmaliCart:(global.asmaliCart||(global.asmaliCart=JSON.parse(localStorage.getItem("cart")||"[]").map(t=>({...t,price:isNaN(parseFloat(t.price))||parseFloat(t.price)<=0?15:parseFloat(t.price)}))),global.asmaliCart)}function T(t){typeof window<"u"?window.asmaliCart=t:global.asmaliCart=t,x()}function x(){let t=c();typeof window<"u"&&localStorage.setItem("cart",JSON.stringify(t))}function g(){try{let t=localStorage.getItem("asmali_settings")||localStorage.getItem("settings");if(t)return JSON.parse(t)}catch{}return{minOrder:500,freeShipping:1e3}}async function j(){try{let t=await fetch("/api/settings?t="+Date.now());if(t.ok){let a=await t.json();localStorage.setItem("asmali_settings",JSON.stringify(a)),typeof updateCartDisplay=="function"&&updateCartDisplay()}}catch(t){console.warn("Ayarlar sunucudan al\u0131namad\u0131:",t)}}function Y(){let t=typeof window<"u"&&window.asmaliCatalog;!t||!Array.isArray(t.products)||c().forEach(a=>{if(a.isConcept||a.isPackage)return;let i=t.products.find(n=>String(n.id)===String(a.id));i&&(a.price=w(i,a.quantity||1,t.campaigns||[]))})}function b(){Y();let t=0,a=0;c().forEach(n=>{let e=parseFloat(n.price)||0;if(n.isPackage&&Array.isArray(n.packageItems)){let l=n.packageItems.reduce((s,r)=>s+(parseFloat(r.price)||0)*(r.quantity||1),0);t+=l*(n.quantity||1),a+=l*(n.quantity||1)*((parseFloat(n.discount)||0)/100)}else t+=e*(n.quantity||1)});let i=Math.max(0,t-a);return{subTotal:t,discountTotal:a,total:i}}function L(t){let{freeShipping:a}=g();return t<a?150:0}function u(t){return`\u20BA${parseFloat(t).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})}`}function _(){let{subTotal:t,discountTotal:a,total:i}=b(),n=L(i),e=i+n;return{subTotal:t,discountTotal:a,productTotal:i,shipping:n,grandTotal:e,freeShippingLimit:g().freeShipping}}function N(){if(document.getElementById("asmali-cart-styles"))return;let t=document.createElement("style");t.id="asmali-cart-styles",t.textContent=`
        .cart-item-card {
            background: white; border-radius: 18px; padding: 16px;
            margin-bottom: 12px; border: 1px solid #f1f5f9;
            transition: all 0.25s ease; position: relative; overflow: visible;
        }
        .cart-item-card:hover { border-color: #eab8b3; transform: translateY(-2px); box-shadow: 0 8px 20px rgba(0,0,0,0.06); }
        .qty-btn {
            background: #f1f5f9; border: none; border-radius: 7px; cursor: pointer;
            font-weight: 900; font-size: 15px; width: 26px; height: 26px;
            display: flex; align-items: center; justify-content: center;
            color: #1e293b; transition: all 0.2s;
        }
        .qty-btn:hover { background: var(--primary,#b3261e); color: white; }
        .qty-ctrl span, .qty-value {
            font-weight: 900;
            font-size: 14px;
            min-width: 24px;
            text-align: center;
            color: #1e293b;
            line-height: 1;
        }
        .trash-btn {
            background: none; border: none; cursor: pointer; font-size: 15px;
            margin-top: 8px; padding: 4px; border-radius: 6px; opacity: 0.5;
            transition: opacity 0.2s; display: block; margin-left: auto;
        }
        .trash-btn:hover { opacity: 1; }
        @keyframes shake {
            0%,100% { transform: rotate(0deg); }
            20%,60% { transform: rotate(-10deg); }
            40%,80% { transform: rotate(10deg); }
        }
        .shake { animation: shake 0.5s ease; }
    `,document.head.appendChild(t)}var z=t=>String(t??"").replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[a]),V=[{has:/bardak|cup/i,want:[/karıştırıcı|kaşık|stirrer|spoon/i,"\xC7ay/kahve kar\u0131\u015Ft\u0131rmak i\xE7in laz\u0131m olur \u{1F944}"],more:[[/kapak|lid/i,"S\u0131cak servis i\xE7in kapak \u015Fart \u2615"],[/tutucu|sleeve|kılıf/i,"Elin yanmas\u0131n diye tutucu \u{1F44C}"],[/peçete|napkin/i,"Pe\xE7ete ile servis tamam \u{1F9FB}"]]},{has:/tabak|plate/i,want:[/çatal|bıçak|fork|knife|kaşık/i,"Taba\u011F\u0131n yan\u0131na \xE7atal-b\u0131\xE7ak \u{1F37D}\uFE0F"],more:[[/peçete|napkin/i,"Pe\xE7ete de laz\u0131m olur \u{1F9FB}"]]},{has:/kutu|box|ambalaj/i,want:[/poşet|bag|etiket|sticker/i,"Paketi tamamlayan po\u015Fet/etiket \u{1F381}"],more:[]}],h=null,C=[];async function W(){if(h)return;let t=window.asmaliCatalog;if(t&&Array.isArray(t.products)){h=t.products,C=t.campaigns||[];return}try{let[a,i]=await Promise.all([fetch("/api/products"),fetch("/api/campaigns")]);h=a.ok?await a.json():[],C=i.ok?await i.json():[]}catch{h=[]}}function G(t,a){let i=new Set(c().map(r=>String(r.id))),n=c().map(r=>String(r.name||"")),e=[],l=new Set,s=(r,d)=>{r&&!i.has(String(r.id))&&!l.has(r.id)&&r.status!=="oos"&&(l.add(r.id),e.push({p:r,why:d}))};if(V.forEach(r=>{n.some(d=>r.has.test(d))&&[r.want,...r.more].forEach(([d,o])=>s(h.find(p=>d.test(p.name_tr||"")),o))}),t<a){let r=a-t,d=h.filter(o=>!i.has(String(o.id))&&!l.has(o.id)&&o.status!=="oos").sort((o,p)=>Math.abs(o.price-r)-Math.abs(p.price-r))[0];s(d,`Kargo bedava i\xE7in \u20BA${Math.ceil(r).toLocaleString("tr-TR")} kald\u0131 \u{1F69A}`)}return e.slice(0,4)}async function R(){let t=document.getElementById("cart-items-list");if(document.getElementById("cart-upsell")?.remove(),!t||!c().length)return;await W();let{total:a}=b(),i=G(a,g().freeShipping||1e3);if(!i.length||document.getElementById("cart-upsell"))return;let n=document.createElement("div");n.id="cart-upsell",n.className="upsell",n.innerHTML='<div class="upsell-title">Yan\u0131na eklemek ister misin?</div><div class="upsell-row">'+i.map(({p:e,why:l})=>`
        <div class="upsell-card"><img src="${z(e.image||"images/bardak.png")}" alt="" loading="lazy"><b>${z(e.name_tr)}</b><small>${z(l)}</small>
        <button type="button" data-id="${z(e.id)}">+ \u20BA${w(e,1,C).toLocaleString("tr-TR")}</button></div>`).join("")+"</div>",n.addEventListener("click",e=>{let l=e.target.closest("button[data-id]");if(!l)return;let s=h.find(d=>String(d.id)===l.dataset.id);if(!s)return;let r=c().find(d=>String(d.id)===String(s.id));r?r.quantity++:c().push({id:String(s.id),name:s.name_tr,image:s.image||"images/bardak.png",price:w(s,1,C),quantity:1}),x(),window.updateCartDisplay&&window.updateCartDisplay()}),t.parentNode.insertBefore(n,t.nextSibling)}function m(){let t=document.getElementById("cart-items-list"),a=document.getElementById("cart-count");if(!t)return;let{minOrder:i,freeShipping:n}=g(),{subTotal:e,discountTotal:l,total:s}=b();setTimeout(R,0);let r=document.getElementById("cart-progress-sticky");if(r)if(s===0)r.innerHTML="";else if(s<i){let o=Math.min(s/i*100,100);r.innerHTML=`
                <div style="padding:14px 20px;background:linear-gradient(135deg,#fff1f2,#ffe4e6);border-bottom:1px solid #fecdd3;">
                    <div style="font-size:12px;color:#9f1239;font-weight:800;display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span>\u26A0\uFE0F Minimum sipari\u015F i\xE7in eksik</span>
                        <span>\u20BA${(i-s).toLocaleString("tr-TR")}</span>
                    </div>
                    <div style="width:100%;height:6px;background:#fecdd3;border-radius:10px;overflow:hidden;">
                        <div style="width:${o}%;height:100%;background:linear-gradient(90deg,#f43f5e,#e11d48);border-radius:10px;transition:width 0.5s;"></div>
                    </div>
                </div>`}else if(s<n){let o=Math.min(s/n*100,100);r.innerHTML=`
                <div style="padding:14px 20px;background:linear-gradient(135deg,#fefce8,#fef9c3);border-bottom:1px solid #fde047;">
                    <div style="font-size:12px;color:#854d0e;font-weight:800;display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span>\u{1F680} \xDCcretsiz kargo i\xE7in eksik</span>
                        <span>\u20BA${(n-s).toLocaleString("tr-TR")}</span>
                    </div>
                    <div style="width:100%;height:6px;background:rgba(0,0,0,0.1);border-radius:10px;overflow:hidden;">
                        <div style="width:${o}%;height:100%;background:linear-gradient(90deg,#f59e0b,#d97706);border-radius:10px;transition:width 0.5s;"></div>
                    </div>
                </div>`}else r.innerHTML=`
                <div style="padding:14px 20px;background:linear-gradient(135deg,#f0fdf4,#dcfce7);border-bottom:1px solid #bbf7d0;text-align:center;">
                    <span style="font-size:14px;color:#166534;font-weight:900;">\u{1F389} KARGO B\u0130ZDEN! \xDCcretsiz teslimat kazand\u0131n\u0131z.</span>
                </div>`;if(t.innerHTML="",c().length===0){t.innerHTML=`
            <div style="text-align:center;padding:80px 20px;color:#cbd5e1;">
                <div style="font-size:60px;margin-bottom:16px;">\u{1F6D2}</div>
                <p style="font-weight:800;font-size:15px;color:#94a3b8;">Sepetiniz bo\u015F</p>
                <p style="font-size:13px;color:#cbd5e1;margin-top:6px;">\xDCr\xFCnleri ke\u015Ffetmek i\xE7in al\u0131\u015Fveri\u015Fe ba\u015Flay\u0131n</p>
            </div>`,a&&(a.style.display="none"),B(0,0,0);return}c().forEach(o=>{let p=document.createElement("div");if(p.dataset.cartItemId=o.id,o.isPackage){p.className="cart-item-card";let y=o.packageItems.reduce((f,v)=>f+parseFloat(v.price)*v.quantity,0)*(1-(o.discount||0)/100)*o.quantity;p.innerHTML=`
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:14px;">
                    <div style="display:flex;gap:12px;flex:1;">
                        <img src="${o.image||"images/bardak.png"}" style="width:64px;height:64px;object-fit:contain;border-radius:12px;background:#f8fafc;padding:6px;border:1px solid #e2e8f0;flex-shrink:0;" loading="lazy">
                        <div>
                            <div style="font-weight:900;font-size:14px;color:#1e293b;line-height:1.3;">${o.name}</div>
                            <div style="font-size:11px;color:#64748b;margin-top:3px;">${o.packageItems?o.packageItems.length+" \xFCr\xFCn":""} \xB7 %${o.discount||0} indirim</div>
                            <div class="qty-ctrl" style="margin-top:10px;display:inline-flex;align-items:center;gap:8px;background:#f8fafc;border-radius:10px;padding:3px 8px;border:1px solid #e2e8f0;">
                                <button class="qty-btn" onclick="updateItemQuantity('${o.id}',-1)">\u2212</button>
                                <span class="qty-value" style="font-weight:900;font-size:14px;min-width:24px;text-align:center;color:#1e293b;">${o.quantity}</span>
                                <button class="qty-btn" onclick="updateItemQuantity('${o.id}',1)">+</button>
                            </div>
                        </div>
                    </div>
                    <div style="text-align:right;flex-shrink:0;">
                        <div style="font-size:17px;font-weight:900;color:var(--primary);">\u20BA${y.toLocaleString("tr-TR",{minimumFractionDigits:2})}</div>
                        <button onclick="removeFromCart('${o.id}')" class="trash-btn">\u{1F5D1}</button>
                    </div>
                </div>`}else if(o.isConcept){let y=(parseFloat(o.price)||0)*(o.quantity||1);p.style.cssText=`
                background: linear-gradient(145deg, #fffdf5, #fef9e7);
                border-radius: 20px;
                margin-bottom: 14px;
                border: 2px solid transparent;
                background-clip: padding-box;
                position: relative;
                overflow: visible;
                box-shadow: 0 8px 32px rgba(212,175,55,0.2);
            `,p.style.background="linear-gradient(145deg, #fffdf5, #fef9e7)",p.style.outline="2px solid #d4af37",p.style.outlineOffset="0px",p.style.borderRadius="20px",p.style.marginBottom="14px",p.style.position="relative",p.style.overflow="visible",p.style.boxShadow="0 8px 32px rgba(212,175,55,0.25), inset 0 1px 0 rgba(255,255,255,0.8)";let f=o.logo&&o.logo.startsWith("data:application/pdf"),v=o.logo?`<div style="margin-top:10px;">
                    <div style="font-size:10px;font-weight:800;color:#b8860b;margin-bottom:4px;text-transform:uppercase;"><i class="fas fa-check-circle" style="color:#22c55e;"></i> Y\xFCklenen Dosya:</div>
                    ${f?`<div style="display:flex;align-items:center;gap:6px;background:rgba(239,68,68,0.1);border-radius:8px;padding:6px 10px;border:1px solid rgba(239,68,68,0.3);">
                               <i class="fas fa-file-pdf" style="color:#ef4444;font-size:18px;"></i>
                               <span style="font-size:11px;color:#d4af37;word-break:break-all;">${o.logoName||"logo.pdf"}</span>
                           </div>`:`<img src="${o.logo}" style="max-width:80px;max-height:50px;object-fit:contain;border-radius:8px;border:1px solid rgba(212,175,55,0.3);">`}
                   </div>`:'<div style="margin-top:8px;font-size:10px;color:#d4af37;font-style:italic;"><i class="fas fa-upload"></i> Logo hen\xFCz y\xFCklenmedi</div>';p.innerHTML=`
                <!-- VIP Ba\u015Fl\u0131k \u015Eeridi \u2014 Her zaman g\xF6r\xFCn\xFCr, ta\u015Fmaz -->
                <div style="
                    background: linear-gradient(90deg, #b8860b, #daa520, #ffd700, #daa520, #b8860b);
                    border-radius: 16px 16px 0 0;
                    padding: 8px 16px;
                    display: flex; align-items: center; gap: 8px;
                    margin: -2px -2px 0 -2px;
                ">
                    <i class="fas fa-crown" style="color:#1a0e00;font-size:14px;"></i>
                    <span style="font-size:10px;font-weight:900;letter-spacing:2px;color:#1a0e00;text-transform:uppercase;">VIP Premium \xD6zel Sipari\u015F</span>
                    <span style="margin-left:auto;font-size:10px;color:rgba(26,14,0,0.7);">\u2726</span>
                </div>

                <div class="vip-perks"><span>\u{1F451} K\u0130\u015E\u0130YE \xD6ZEL TASARIM</span><span>\u2726 PREM\u0130UM BASKI</span><span>\u{1F50D} \xDCRET\u0130M \xD6NCES\u0130 KONTROL</span></div>
                <!-- \u0130\xE7erik -->
                <div style="padding:14px 16px 16px;">
                    <div style="display:flex;align-items:flex-start;gap:14px;">
                        <!-- \xDCr\xFCn g\xF6rseli -->
                        <div style="
                            width:72px;height:72px;border-radius:14px;
                            background:linear-gradient(135deg,#fffbeb,#fef3c7);
                            border:2px solid rgba(212,175,55,0.4);
                            display:flex;align-items:center;justify-content:center;
                            overflow:hidden;flex-shrink:0;
                        ">
                            <img src="${o.image||"images/bardak.png"}" style="width:100%;height:100%;object-fit:contain;padding:6px;" loading="lazy">
                        </div>

                        <!-- Bilgiler -->
                        <div style="flex:1;min-width:0;">
                            <div style="font-weight:900;font-size:15px;color:#1a1a1a;margin-bottom:4px;line-height:1.3;">${o.name}</div>

                            ${o.note?`
                            <div style="
                                font-size:11px;color:#7c5f00;background:#fffbeb;
                                padding:6px 10px;border-radius:8px;margin-bottom:8px;
                                border-left:3px solid #d4af37;font-style:italic;
                            ">"${o.note}"</div>`:""}

                            ${v}

                            <!-- Adet kontrol\xFC -->
                            <div style="
                                display:inline-flex;align-items:center;gap:8px;
                                background:#fffbeb;border-radius:10px;padding:4px 10px;
                                border:1px solid rgba(212,175,55,0.4);margin-top:10px;
                            ">
                                <button class="qty-btn" onclick="updateItemQuantity('${o.id}',-1)" style="background:rgba(212,175,55,0.2);">\u2212</button>
                                <span style="font-weight:900;font-size:15px;min-width:24px;text-align:center;color:#b8860b;">${o.quantity}</span>
                                <button class="qty-btn" onclick="updateItemQuantity('${o.id}',1)" style="background:rgba(212,175,55,0.2);">+</button>
                            </div>
                        </div>

                        <!-- Fiyat + Sil -->
                        <div style="text-align:right;flex-shrink:0;">
                            <div style="
                                font-size:20px;font-weight:900;
                                background:linear-gradient(135deg,#b8860b,#d4af37);
                                -webkit-background-clip:text;-webkit-text-fill-color:transparent;
                                background-clip:text;
                            ">\u20BA${y.toLocaleString("tr-TR",{minimumFractionDigits:2})}</div>
                            <div style="font-size:10px;color:#b8860b;margin-top:2px;">adet ba\u015F\u0131na</div>
                            <button onclick="removeFromCart('${o.id}')" style="
                                background:none;border:none;cursor:pointer;font-size:16px;
                                opacity:0.5;transition:opacity 0.2s;display:block;margin:8px 0 0 auto;
                            " onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.5'">\u{1F5D1}</button>
                        </div>
                    </div>
                </div>`}else{p.className="cart-item-card";let y=parseFloat(o.price)*o.quantity;p.innerHTML=`
                <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                    <div style="display:flex;align-items:center;gap:12px;flex:1;">
                        <img src="${o.image||"images/bardak.png"}" style="width:64px;height:64px;object-fit:contain;border-radius:14px;background:#f8fafc;border:1px solid #e2e8f0;padding:6px;flex-shrink:0;" loading="lazy">
                        <div style="flex:1;min-width:0;">
                            <div style="font-weight:800;font-size:14px;color:#1e293b;line-height:1.3;margin-bottom:8px;">${o.name}</div>
                            <div class="qty-ctrl" style="display:inline-flex;align-items:center;gap:8px;background:#f8fafc;border-radius:10px;padding:3px 8px;border:1px solid #e2e8f0;">
                                <button class="qty-btn" onclick="updateItemQuantity('${o.id}',-1)">\u2212</button>
                                <span class="qty-value" style="font-weight:900;font-size:14px;min-width:24px;text-align:center;color:#1e293b;">${o.quantity}</span>
                                <button class="qty-btn" onclick="updateItemQuantity('${o.id}',1)">+</button>
                            </div>
                        </div>
                    </div>
                    <div style="text-align:right;flex-shrink:0;">
                        <div style="font-size:17px;font-weight:900;color:var(--primary);">\u20BA${y.toLocaleString("tr-TR",{minimumFractionDigits:2})}</div>
                        <button onclick="removeFromCart('${o.id}')" class="trash-btn">\u{1F5D1}</button>
                    </div>
                </div>`}t.appendChild(p)}),B(e,l,s);let d=c().reduce((o,p)=>o+p.quantity,0);a&&(a.textContent=d,a.style.display=d>0?"flex":"none")}function $(){return window.asmaliConsent?!0:(document.querySelector(".checkout-consent")?.classList.add("is-missing"),document.getElementById("checkout-consent")?.focus(),!1)}function B(t,a,i){let n=document.getElementById("cart-total-price-area");if(!n)return;let e=L(i),l=i+e,s=Math.round((l-l/1.2)*100)/100;n.innerHTML=`
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:#64748b;font-size:13px;">
            <span>\xDCr\xFCnler (ara toplam)</span>
            <span>\u20BA${t.toLocaleString("tr-TR",{minimumFractionDigits:2})}</span>
        </div>
        ${a>0?`
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:#16a34a;font-size:13px;font-weight:700;">
            <span>\u{1F381} \u0130ndirim</span>
            <span>\u2212\u20BA${a.toLocaleString("tr-TR",{minimumFractionDigits:2})}</span>
        </div>`:""}
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:#475569;font-size:13px;">
            <span>\xDCr\xFCn tutar\u0131</span>
            <span>\u20BA${i.toLocaleString("tr-TR",{minimumFractionDigits:2})}</span>
        </div>
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:${e>0?"#dc2626":"#16a34a"};font-size:13px;font-weight:700;">
            <span>${e>0?"\u{1F69A} Kargo":"\u{1F389} Kargo (\xDCcretsiz)"}</span>
            <span>${e>0?"\u20BA"+e.toLocaleString("tr-TR"):"\xDCcretsiz"}</span>
        </div>
            <div style="display:flex;justify-content:space-between;color:var(--primary);font-weight:900;font-size:18px;margin-top:10px;padding-top:10px;border-top:2px solid #f1f5f9;">
                <span>\xD6DENECEK TOPLAM</span>
                <span style="font-weight:900;font-size:22px;color:var(--primary);">\u20BA${l.toLocaleString("tr-TR",{minimumFractionDigits:2})}</span>
            </div>
            ${i>0?`<label class="checkout-consent"><input type="checkbox" id="checkout-consent" ${window.asmaliConsent?"checked":""} onchange="window.asmaliConsent=this.checked">
                <span><a href="mesafeli-satis.html" target="_blank">\xD6n bilgilendirmeyi ve mesafeli sat\u0131\u015F s\xF6zle\u015Fmesini</a> okudum, kabul ediyorum. <a href="kvkk.html" target="_blank">KVKK ayd\u0131nlatma metni</a></span></label>
            <div id="checkout-options">
                <button type="button" onclick="whatsappCheckout()">
                    <i class="fab fa-whatsapp" aria-hidden="true"></i>
                    <span>WhatsApp ile sipari\u015F ver</span>
                </button>
                ${g().cardPayment?`<button type="button" onclick="payWithPayTR()">
                    <i class="fas fa-credit-card" aria-hidden="true"></i>
                    <span>Kredi Kart\u0131</span>
                </button>`:""}
            </div>`:""}
`}function F(){window.addEventListener("storage",t=>{t.key==="cart"&&(T(JSON.parse(t.newValue||"[]")),m())})}function S(t){if(!t)return;let a=document.getElementById("open-cart-modal");if(!a)return;let i=t.cloneNode(!0),n=t.getBoundingClientRect(),e=a.getBoundingClientRect();Object.assign(i.style,{position:"fixed",left:n.left+"px",top:n.top+"px",width:"80px",height:"80px",zIndex:"100000",pointerEvents:"none",transition:"all 0.75s cubic-bezier(0.19, 1, 0.22, 1)",borderRadius:"12px",objectFit:"contain"}),document.body.appendChild(i),requestAnimationFrame(()=>{i.style.transform=`translate(${e.left-n.left}px, ${e.top-n.top}px) scale(0.1)`,i.style.opacity="0.4"}),setTimeout(()=>{i.remove(),a.classList.add("shake"),setTimeout(()=>a.classList.remove("shake"),500)},750)}function q(t){let a=document.getElementById("vip-toast-overlay");a&&a.remove();let i=document.createElement("div");i.id="vip-toast-overlay",i.style.cssText=`
        position: fixed; inset: 0; z-index: 999999;
        display: flex; align-items: center; justify-content: center;
        pointer-events: none;
    `,i.innerHTML=`
        <div id="vip-toast-card" style="
            background: linear-gradient(145deg, #0f0c29, #1a1040, #24243e);
            border: 2px solid rgba(212,175,55,0.6);
            border-radius: 28px;
            padding: 40px 50px;
            text-align: center;
            box-shadow: 0 0 60px rgba(212,175,55,0.3), 0 30px 60px rgba(0,0,0,0.5);
            opacity: 0;
            transform: scale(0.8) translateY(30px);
            transition: all 0.5s cubic-bezier(0.34,1.56,0.64,1);
            min-width: 340px;
            max-width: 90vw;
            position: relative;
            overflow: hidden;
        ">
            <!-- Shimmer arka plan -->
            <div style="
                position: absolute; inset: 0;
                background: linear-gradient(105deg, transparent 40%, rgba(212,175,55,0.07) 50%, transparent 60%);
                animation: vip-shimmer 2.5s infinite;
                pointer-events: none;
            "></div>

            <!-- K\xF6\u015Fe s\xFCsleme -->
            <div style="position:absolute;top:12px;left:18px;color:rgba(212,175,55,0.4);font-size:18px;">\u2726</div>
            <div style="position:absolute;top:12px;right:18px;color:rgba(212,175,55,0.4);font-size:18px;">\u2726</div>
            <div style="position:absolute;bottom:12px;left:18px;color:rgba(212,175,55,0.4);font-size:14px;">\u2726</div>
            <div style="position:absolute;bottom:12px;right:18px;color:rgba(212,175,55,0.4);font-size:14px;">\u2726</div>

            <!-- Crown ikonu -->
            <div style="
                width: 80px; height: 80px; border-radius: 50%;
                background: linear-gradient(135deg, #b8860b, #ffd700, #daa520);
                display: flex; align-items: center; justify-content: center;
                margin: 0 auto 20px;
                box-shadow: 0 0 30px rgba(212,175,55,0.5);
                animation: vip-pulse 1.5s ease-in-out infinite;
            ">
                <i class="fas fa-crown" style="color:#1a0e00; font-size:34px;"></i>
            </div>

            <!-- Ba\u015Fl\u0131k -->
            <div style="
                font-size: 11px; font-weight: 800; letter-spacing: 3px;
                color: #d4af37; margin-bottom: 10px; text-transform: uppercase;
            ">\u2726 VIP Premium Sipari\u015Fe Eklendi \u2726</div>

            <!-- \xDCr\xFCn ad\u0131 -->
            <div style="
                font-size: 20px; font-weight: 900; color: white;
                margin-bottom: 8px; line-height: 1.3;
            ">${t}</div>

            <div style="
                font-size: 13px; color: rgba(212,175,55,0.8);
                font-style: italic; margin-bottom: 24px;
            ">\xD6zel tasar\u0131m\u0131n\u0131z sepete eklendi</div>

            <!-- \u0130lerleme \xE7ubu\u011Fu -->
            <div style="width:100%; height:3px; background:rgba(255,255,255,0.1); border-radius:10px; overflow:hidden;">
                <div id="vip-toast-bar" style="
                    height:100%;
                    background: linear-gradient(90deg, #b8860b, #ffd700);
                    width: 100%;
                    border-radius: 10px;
                    transition: width 3s linear;
                "></div>
            </div>
        </div>

        <style>
            @keyframes vip-shimmer {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(200%); }
            }
            @keyframes vip-pulse {
                0%, 100% { transform: scale(1); box-shadow: 0 0 30px rgba(212,175,55,0.5); }
                50% { transform: scale(1.08); box-shadow: 0 0 50px rgba(212,175,55,0.8); }
            }
        </style>
    `,document.body.appendChild(i),requestAnimationFrame(()=>{let n=document.getElementById("vip-toast-card");n&&(n.style.opacity="1",n.style.transform="scale(1) translateY(0)"),setTimeout(()=>{let e=document.getElementById("vip-toast-bar");e&&(e.style.width="0%")},100)}),setTimeout(()=>{let n=document.getElementById("vip-toast-card");n&&(n.style.opacity="0",n.style.transform="scale(0.9) translateY(-20px)"),setTimeout(()=>i.remove(),500)},3200)}function D(t,a,i,n=!1){let e=t;typeof t=="string"||typeof t=="number"?e={id:String(t),name:a,price:parseFloat(i),quantity:1,isConcept:n}:(e={...e},n&&(e.isConcept=!0),e.quantity||(e.quantity=1));let l=null,s=document.getElementById("product-detail-modal");s&&s.style.display==="block"&&(l=document.getElementById("detail-img")),l||(l=document.querySelector(`.add-to-cart[onclick*="'${e.id}'"]`)?.closest(".product-card")?.querySelector("img")),l&&S(l);let r=c().find(d=>d.id===e.id);r?r.quantity+=e.quantity||1:c().push(e),x(),setTimeout(()=>{m(),document.body.classList.add("cart-open")},800),e.isConcept&&typeof q=="function"&&q(e.name)}async function A(t){try{let[a,i]=await Promise.all([fetch("/api/packages"),fetch("/api/products")]),n=await a.json(),e=await i.json(),l=n.find(f=>String(f.id)===String(t));if(!l)return;let r=(l.items||"").split(",").map(f=>f.trim()).filter(Boolean).reduce((f,v)=>{let k=e.find(E=>String(E.id)===v);if(k){let E=(window.onCardQuantities||{})[`${t}-${k.id}`]||1;f.push({id:k.id,name:k.name_tr,price:k.price,image:k.image,quantity:E})}return f},[]),d=document.querySelector(`button[onclick*="addPackageToCart('${t}')"]`)?.closest(".package-card"),o=d?d.querySelector("img"):null;o&&S(o);let p=c().findIndex(f=>String(f.id)===String(l.id)),y=(l.name||"").toLowerCase().includes("s\xFCper");p>-1?y?(c()[p].packageItems=r,c()[p].quantity=1):c()[p].quantity++:c().push({id:String(l.id),name:l.name,image:l.image||"images/bardak.png",discount:l.discount||0,quantity:1,isPackage:!0,packageItems:r}),x(),setTimeout(()=>{m(),document.body.classList.add("cart-open")},800)}catch(a){console.error("addPackageToCart hatas\u0131:",a)}}function P(t){T(c().filter(a=>a.id!==t)),m()}function O(t,a){let i=c().find(n=>n.id===t);i&&(i.quantity=Math.max(0,i.quantity+a),i.quantity===0?P(t):(x(),m()))}async function H(){if(!$())return;let{minOrder:t}=g(),{total:a}=b();if(a<t){alert(`Minimum sipari\u015F tutar\u0131 \u20BA${t.toLocaleString("tr-TR")} TL'dir.`);return}let i=JSON.parse(localStorage.getItem("asmali_user_data")||"{}");if(!i.name||!i.phone||!i.address){alert("L\xFCtfen sipari\u015F i\xE7in profil bilgilerinizi doldurun.");let d=document.getElementById("profile-modal");d&&(d.style.display="block");return}let n=window.open("","_blank"),e;try{let d=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({payment:"havale",customer:{name:i.name,phone:i.phone,address:i.address},items:c().map(o=>({id:o.id,name:o.name,quantity:o.quantity,price:o.price,isConcept:!!o.isConcept,isPackage:!!o.isPackage,packageItems:o.isPackage?(o.packageItems||[]).map(p=>({id:p.id,quantity:p.quantity})):void 0}))})});if(e=await d.json(),!d.ok||!e.success)throw new Error(e.error||"Sipari\u015F olu\u015Fturulamad\u0131")}catch(d){n&&n.close(),alert("Sipari\u015F olu\u015Fturulamad\u0131: "+d.message);return}try{let d=JSON.parse(localStorage.getItem("asmali_my_orders")||"[]").filter(o=>o!==e.orderId);d.unshift(e.orderId),localStorage.setItem("asmali_my_orders",JSON.stringify(d.slice(0,20)))}catch{}let l=e.total,s=`*Asmal\u0131 Ambalaj \u2014 Yeni Sipari\u015F*
Sipari\u015F No: ${e.orderId}

`;c().forEach(d=>{s+=`\u{1F4E6} ${d.quantity}\xD7 ${d.name}
`,d.note&&(s+=`   \u2514 \u{1F4DD} Not: ${d.note}
`),d.isConcept&&(s+=`   \u2514 \u{1F451} VIP Premium \xD6zel Tasar\u0131m
`),d.logo&&(s+=`   \u2514 \u{1F5BC}\uFE0F Logo y\xFCklendi (WhatsApp \xFCzerinden iletilecek)
`)}),s+=`
*\u{1F4B0} Toplam (kargo dahil): \u20BA${l.toLocaleString("tr-TR",{minimumFractionDigits:2})}*
`,s+=`Havale a\xE7\u0131klamas\u0131na sipari\u015F numaras\u0131n\u0131 yaz\u0131n\u0131z: ${e.orderId}

`,s+=`\u{1F464} ${i.name}
\u{1F4DE} ${i.phone}
\u{1F3E0} ${i.address}`;let r=`https://wa.me/905304640120?text=${encodeURIComponent(s)}`;n?n.location.href=r:window.location.href=r,alert(`Sipari\u015Finiz al\u0131nd\u0131. Sipari\u015F numaran\u0131z: ${e.orderId}
Durumu "Sipari\u015F Takip" sayfas\u0131ndan izleyebilirsiniz.`)}function K(t,{compact:a=!1}={}){return`
        <div class="pay-breakdown" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:${a?"10px 12px":"14px 16px"};font-size:${a?"12px":"13px"};">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:#64748b;">
                <span>\xDCr\xFCnler (ara toplam)</span>
                <span>${u(t.subTotal)}</span>
            </div>
            ${t.discountTotal>0?`<div style="display:flex;justify-content:space-between;margin-bottom:6px;color:#16a34a;font-weight:700;">
                <span>\u0130ndirim</span><span>\u2212${u(t.discountTotal)}</span>
            </div>`:""}
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:#475569;">
                <span>\xDCr\xFCn tutar\u0131</span>
                <span>${u(t.productTotal)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:${t.shipping>0?"#dc2626":"#16a34a"};font-weight:700;">
                <span>${t.shipping>0?"Kargo":"Kargo (\xFCcretsiz)"}</span>
                <span>${t.shipping>0?u(t.shipping):"\xDCcretsiz"}</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding-top:8px;margin-top:6px;border-top:2px solid #e2e8f0;font-weight:900;font-size:${a?"15px":"17px"};color:#8c1d17;">
                <span>\xD6denecek tutar</span>
                <span>${u(t.grandTotal)}</span>
            </div>
            ${t.shipping>0&&t.freeShippingLimit?`<p style="margin:8px 0 0;font-size:10px;color:#94a3b8;">\u20BA${t.freeShippingLimit.toLocaleString("tr-TR")} \xFCzeri sipari\u015Flerde kargo \xFCcretsiz.</p>`:""}
        </div>`}async function X(t,a,i,n){a.innerHTML='<p style="text-align:center;color:#64748b;font-size:12px;padding:12px;"><i class="fas fa-spinner fa-spin"></i> Taksit oranlar\u0131 y\xFCkleniyor\u2026</p>';try{let e=await fetch(`/api/paytr-installments?amount=${encodeURIComponent(t)}`),l=await e.json();if(!e.ok||!l.plans?.length)throw new Error(l.error||"Oran al\u0131namad\u0131");let s=`<p style="margin:0 0 10px;font-size:11px;color:#64748b;line-height:1.4;">
            <i class="fas fa-info-circle"></i> ${u(t)} i\xE7in g\xFCncel taksit se\xE7enekleri (PayTR). Kart\u0131n\u0131z\u0131 girdi\u011Finizde iframe i\xE7inde de g\xFCncel taksitler g\xF6r\xFCn\xFCr.
        </p>`;for(let r of l.plans.slice(0,6)){s+=`<div style="margin-bottom:12px;background:#fafafa;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
                <div style="padding:8px 10px;background:linear-gradient(135deg,#fbeceb,#f8fafc);font-weight:800;font-size:11px;color:#8c1d17;text-transform:uppercase;">${r.label}</div>
                <div style="padding:8px;display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">`;for(let d of r.options)s+=`<div style="background:white;border:1px solid #e2e8f0;border-radius:8px;padding:8px;text-align:center;">
                    <div style="font-size:10px;color:#94a3b8;">${d.count} Taksit</div>
                    <div style="font-size:13px;font-weight:900;color:#1e293b;">${u(d.monthly)}</div>
                    <div style="font-size:9px;color:#64748b;">/ ay \xB7 toplam ${u(d.total)}</div>
                </div>`;s+="</div></div>"}a.innerHTML=s}catch(e){console.warn("Taksit API:",e),a.innerHTML='<p style="font-size:11px;color:#94a3b8;">Taksit tablosu y\xFCklenemedi. Kart bilgilerinizi girdi\u011Finizde PayTR ekran\u0131nda taksit se\xE7enekleri g\xF6r\xFCnecektir.</p>'}if(i&&n&&!String(i).startsWith("mock_")){let e=document.createElement("script"),l=Math.round(t);e.src=`https://www.paytr.com/odeme/taksit-tablosu/v2?token=${encodeURIComponent(i)}&merchant_id=${encodeURIComponent(n)}&amount=${l}&taksit=12&tumu=1`,e.onload=()=>{let s=document.getElementById("paytr_taksit_tablosu_widget");s&&s.innerHTML.trim()&&(a.insertAdjacentHTML("beforeend",'<p style="margin:12px 0 6px;font-size:10px;font-weight:800;color:#8c1d17;">PayTR resmi taksit tablosu</p><div id="paytr_taksit_tablosu_widget_wrap"></div>'),document.getElementById("paytr_taksit_tablosu_widget_wrap")?.appendChild(s))},document.body.appendChild(e)}}async function J(){if(!$())return;let t=_(),{minOrder:a}=g();if(t.productTotal<a){alert(`Minimum sipari\u015F tutar\u0131 \u20BA${a.toLocaleString("tr-TR")} TL'dir.`);return}let i=JSON.parse(localStorage.getItem("asmali_user_data")||"{}");if(!i.name||!i.phone||!i.address){alert("L\xFCtfen \xF6deme i\xE7in profil bilgilerinizi doldurun.");let s=document.getElementById("profile-modal");s&&(s.style.display="block");return}if(!await new Promise(s=>{let r=document.createElement("div");r.style.cssText="position:fixed;inset:0;background:rgba(15,23,42,0.7);backdrop-filter:blur(8px);z-index:99998;display:flex;align-items:center;justify-content:center;padding:20px;",r.innerHTML=`
            <div style="background:white;border-radius:24px;padding:0;max-width:520px;width:100%;max-height:90vh;overflow-y:auto;box-shadow:0 25px 60px rgba(0,0,0,0.3);">
                <div style="background:linear-gradient(135deg,#b3261e,#b3261e);padding:22px 24px;color:white;">
                    <h3 style="margin:0;font-size:17px;font-weight:900;">\xD6deme \xD6zeti</h3>
                    <p style="margin:6px 0 0;font-size:12px;opacity:0.85;">Tutar d\xF6k\xFCm\xFCn\xFC kontrol edin</p>
                </div>
                <div style="padding:20px 24px;display:flex;flex-direction:column;gap:14px;">
                    ${K(t,{compact:!0})}
                    <div style="background:#f8fafc;border-radius:14px;padding:14px;font-size:13px;color:#334155;line-height:1.5;">
                        <b>${i.name}</b><br>
                        ${i.phone}<br>
                        <span style="color:#64748b;">${i.address}</span>
                    </div>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                        <button type="button" id="conf-edit-btn" style="padding:14px;border-radius:12px;border:2px solid #e2e8f0;background:white;cursor:pointer;font-weight:700;">D\xFCzenle</button>
                        <button type="button" id="conf-ok-btn" style="padding:14px;border-radius:12px;border:none;background:linear-gradient(135deg,#b3261e,#b3261e);cursor:pointer;font-weight:900;color:white;">Onayla ve \xD6de</button>
                    </div>
                </div>
            </div>`,document.body.appendChild(r),r.querySelector("#conf-ok-btn").onclick=()=>{r.remove(),s(!0)},r.querySelector("#conf-edit-btn").onclick=()=>{r.remove(),document.getElementById("profile-modal").style.display="block",s(!1)},r.addEventListener("click",d=>{d.target===r&&(r.remove(),s(!1))})}))return;let e=document.querySelector('button[onclick="payWithPayTR()"]'),l=e?.innerHTML;e&&(e.disabled=!0,e.innerHTML='<span class="loading-spinner"></span> BEKLEY\u0130N...');try{let r=await(await fetch("/api/paytr-token",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({cart:c(),user:i,totalAmount:t.grandTotal})})).json();if(!r.token){alert("\xD6deme ba\u015Flat\u0131lamad\u0131: "+(r.error||"Bilinmeyen hata"));return}document.getElementById("paytr-modal")?.remove();let d=document.createElement("div");if(d.id="paytr-modal",d.style.cssText="position:fixed;inset:0;background:rgba(15,23,42,0.92);backdrop-filter:blur(20px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:10px;",d.innerHTML=`
            <div class="paytr-shell" style="width:100%;max-width:1200px;background:#f8fafc;border-radius:28px;overflow:hidden;height:min(95vh,900px);display:flex;flex-direction:column;box-shadow:0 40px 80px rgba(0,0,0,0.5);">
                <div class="paytr-head" style="padding:16px 22px;display:flex;justify-content:space-between;align-items:center;background:linear-gradient(135deg,#1e293b,#334155);flex-shrink:0;gap:12px;">
                    <div style="display:flex;align-items:center;gap:12px;min-width:0;">
                        <div style="width:42px;height:42px;background:rgba(16,185,129,0.15);border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                            <i class="fas fa-shield-halved" style="color:#10b981;font-size:18px;"></i>
                        </div>
                        <div style="min-width:0;">
                            <h3 style="margin:0;color:white;font-size:16px;font-weight:900;">G\xFCvenli \xD6deme</h3>
                            <p style="margin:2px 0 0;font-size:11px;color:#94a3b8;">PayTR \xB7 SSL</p>
                        </div>
                    </div>
                    <div style="display:flex;align-items:center;gap:16px;flex-shrink:0;">
                        <div class="paytr-head-total" style="text-align:right;">
                            <p style="margin:0;font-size:10px;color:#94a3b8;">Toplam</p>
                            <p style="margin:0;font-size:20px;font-weight:900;color:#10b981;">${u(t.grandTotal)}</p>
                        </div>
                        <button type="button" id="paytr-modal-close" style="background:rgba(255,255,255,0.1);border:none;width:38px;height:38px;border-radius:50%;font-size:22px;cursor:pointer;color:#fff;">&times;</button>
                    </div>
                </div>
                <div class="paytr-body" style="flex:1;display:flex;overflow:hidden;min-height:0;background:white;">
                    <div class="paytr-side" style="width:340px;flex-shrink:0;background:#f8fafc;border-right:1px solid #e2e8f0;display:flex;flex-direction:column;overflow-y:auto;">
                        <div style="padding:20px;">
                            <h4 style="margin:0 0 15px;font-size:14px;color:#1e293b;font-weight:800;">Sipari\u015F \xD6zeti</h4>
                            ${K(t)}
                        </div>
                        <div style="margin:0 20px 20px;background:white;border-radius:16px;border:1px solid #e2e8f0;overflow:hidden;box-shadow:0 4px 6px -1px rgba(0,0,0,0.05);">
                            <div style="padding:15px;background:linear-gradient(to right,#f8fafc,#f1f5f9);border-bottom:1px solid #e2e8f0;">
                                <p style="margin:0;font-size:12px;font-weight:800;color:#334155;"><i class="fas fa-credit-card" style="color:#b3261e;"></i> Taksit Se\xE7enekleri</p>
                            </div>
                            <div id="paytr-installments-panel" style="padding:15px;max-height:35vh;overflow-y:auto;"></div>
                            <div id="paytr_taksit_tablosu" style="display:none;"></div>
                        </div>
                    </div>
                    <div class="paytr-frame" style="flex:1;display:flex;flex-direction:column;background:white;min-width:0;position:relative;">
                        <iframe src="https://www.paytr.com/odeme/guvenli/${r.token}" id="paytr-iframe" title="PayTR \xD6deme" style="width:100%;height:100%;flex:1;border:none;"></iframe>
                    </div>
                </div>
            </div>`,document.body.appendChild(d),!document.getElementById("paytr-checkout-styles")){let p=document.createElement("style");p.id="paytr-checkout-styles",p.textContent=`
                @media (max-width:768px) {
                    .paytr-shell { height: 100vh !important; max-height: 100dvh !important; border-radius: 0 !important; }
                    .paytr-side { display: none !important; }
                    .paytr-frame { height: 100% !important; }
                }
            `,document.head.appendChild(p)}d.querySelector("#paytr-modal-close").onclick=()=>d.remove();let o=document.getElementById("paytr-installments-panel");X(t.grandTotal,o,r.token,r.merchantId||"678000"),localStorage.setItem("last_order_id",r.orderId);try{let p=JSON.parse(localStorage.getItem("asmali_my_orders")||"[]").filter(y=>y!==r.orderId);p.unshift(r.orderId),localStorage.setItem("asmali_my_orders",JSON.stringify(p.slice(0,20)))}catch{}}catch(s){console.error("PayTR hatas\u0131:",s),alert("\xD6deme sistemine ba\u011Flan\u0131lamad\u0131.")}finally{e&&(e.disabled=!1,e.innerHTML=l)}}function U(){document.body.classList.add("cart-open"),m()}function I(){document.body.classList.remove("cart-open")}function Z(){document.getElementById("open-cart-modal")?.addEventListener("click",U),document.getElementById("cart-close-btn")?.addEventListener("click",I),document.getElementById("cart-overlay")?.addEventListener("click",I),document.addEventListener("keydown",t=>{t.key==="Escape"&&document.body.classList.contains("cart-open")&&I()})}function M(){document.hidden||j()}N();Z();F();M();m();document.addEventListener("visibilitychange",()=>{document.hidden||M()});setInterval(M,6e4);Object.assign(window,{addToCart:D,addPackageToCart:A,removeFromCart:P,updateItemQuantity:O,updateCartDisplay:m,whatsappCheckout:H,payWithPayTR:J,flyToCart:S,openCart:U,closeCart:I});})();
