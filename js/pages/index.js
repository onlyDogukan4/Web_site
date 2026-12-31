(()=>{function it(t,e,n=Date.now()){if(!t?.campaign_id||!Array.isArray(e))return null;let i=e.find(s=>String(s.id)===String(t.campaign_id));if(!i)return null;let r=Number(i.percent)||0;return r<=0||r>90||i.start&&n<new Date(i.start+"T00:00:00").getTime()||i.end&&n>new Date(i.end+"T23:59:59").getTime()?null:i}function b(t,e,n,i){let r=Number(t.price)||0,s=it(t,n,i);s&&(r*=1-Number(s.percent)/100);let c=Number(t.bulk_threshold)||0,a=Number(t.bulk_rate)||0;return c>0&&a>0&&a<=90&&e>=c&&(r*=1-a/100),Math.round(r*100)/100}typeof window<"u"&&(window.asmaliCart||(window.asmaliCart=JSON.parse(localStorage.getItem("cart")||"[]").map(t=>({...t,price:isNaN(parseFloat(t.price))||parseFloat(t.price)<=0?15:parseFloat(t.price)}))));function f(){return typeof window<"u"?window.asmaliCart:(global.asmaliCart||(global.asmaliCart=JSON.parse(localStorage.getItem("cart")||"[]").map(t=>({...t,price:isNaN(parseFloat(t.price))||parseFloat(t.price)<=0?15:parseFloat(t.price)}))),global.asmaliCart)}function B(t){typeof window<"u"?window.asmaliCart=t:global.asmaliCart=t,w()}function w(){let t=f();typeof window<"u"&&localStorage.setItem("cart",JSON.stringify(t))}function S(){try{let t=localStorage.getItem("asmali_settings")||localStorage.getItem("settings");if(t)return JSON.parse(t)}catch{}return{minOrder:500,freeShipping:1e3}}function rt(){let t=typeof window<"u"&&window.asmaliCatalog;!t||!Array.isArray(t.products)||f().forEach(e=>{if(e.isConcept||e.isPackage)return;let n=t.products.find(i=>String(i.id)===String(e.id));n&&(e.price=b(n,e.quantity||1,t.campaigns||[]))})}function T(){rt();let t=0,e=0;f().forEach(i=>{let r=parseFloat(i.price)||0;if(i.isPackage&&Array.isArray(i.packageItems)){let s=i.packageItems.reduce((c,a)=>c+(parseFloat(a.price)||0)*(a.quantity||1),0);t+=s*(i.quantity||1),e+=s*(i.quantity||1)*((parseFloat(i.discount)||0)/100)}else t+=r*(i.quantity||1)});let n=Math.max(0,t-e);return{subTotal:t,discountTotal:e,total:n}}function M(t){let{freeShipping:e}=S();return t<e?150:0}var L=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),ot=[{has:/bardak|cup/i,want:[/karıştırıcı|kaşık|stirrer|spoon/i,"\xC7ay/kahve kar\u0131\u015Ft\u0131rmak i\xE7in laz\u0131m olur \u{1F944}"],more:[[/kapak|lid/i,"S\u0131cak servis i\xE7in kapak \u015Fart \u2615"],[/tutucu|sleeve|kılıf/i,"Elin yanmas\u0131n diye tutucu \u{1F44C}"],[/peçete|napkin/i,"Pe\xE7ete ile servis tamam \u{1F9FB}"]]},{has:/tabak|plate/i,want:[/çatal|bıçak|fork|knife|kaşık/i,"Taba\u011F\u0131n yan\u0131na \xE7atal-b\u0131\xE7ak \u{1F37D}\uFE0F"],more:[[/peçete|napkin/i,"Pe\xE7ete de laz\u0131m olur \u{1F9FB}"]]},{has:/kutu|box|ambalaj/i,want:[/poşet|bag|etiket|sticker/i,"Paketi tamamlayan po\u015Fet/etiket \u{1F381}"],more:[]}],x=null,I=[];async function st(){if(x)return;let t=window.asmaliCatalog;if(t&&Array.isArray(t.products)){x=t.products,I=t.campaigns||[];return}try{let[e,n]=await Promise.all([fetch("/api/products"),fetch("/api/campaigns")]);x=e.ok?await e.json():[],I=n.ok?await n.json():[]}catch{x=[]}}function ct(t,e){let n=new Set(f().map(a=>String(a.id))),i=f().map(a=>String(a.name||"")),r=[],s=new Set,c=(a,u)=>{a&&!n.has(String(a.id))&&!s.has(a.id)&&a.status!=="oos"&&(s.add(a.id),r.push({p:a,why:u}))};if(ot.forEach(a=>{i.some(u=>a.has.test(u))&&[a.want,...a.more].forEach(([u,o])=>c(x.find(l=>u.test(l.name_tr||"")),o))}),t<e){let a=e-t,u=x.filter(o=>!n.has(String(o.id))&&!s.has(o.id)&&o.status!=="oos").sort((o,l)=>Math.abs(o.price-a)-Math.abs(l.price-a))[0];c(u,`Kargo bedava i\xE7in \u20BA${Math.ceil(a).toLocaleString("tr-TR")} kald\u0131 \u{1F69A}`)}return r.slice(0,4)}async function N(){let t=document.getElementById("cart-items-list");if(document.getElementById("cart-upsell")?.remove(),!t||!f().length)return;await st();let{total:e}=T(),n=ct(e,S().freeShipping||1e3);if(!n.length||document.getElementById("cart-upsell"))return;let i=document.createElement("div");i.id="cart-upsell",i.className="upsell",i.innerHTML='<div class="upsell-title">Yan\u0131na eklemek ister misin?</div><div class="upsell-row">'+n.map(({p:r,why:s})=>`
        <div class="upsell-card"><img src="${L(r.image||"images/bardak.png")}" alt="" loading="lazy"><b>${L(r.name_tr)}</b><small>${L(s)}</small>
        <button type="button" data-id="${L(r.id)}">+ \u20BA${b(r,1,I).toLocaleString("tr-TR")}</button></div>`).join("")+"</div>",i.addEventListener("click",r=>{let s=r.target.closest("button[data-id]");if(!s)return;let c=x.find(u=>String(u.id)===s.dataset.id);if(!c)return;let a=f().find(u=>String(u.id)===String(c.id));a?a.quantity++:f().push({id:String(c.id),name:c.name_tr,image:c.image||"images/bardak.png",price:b(c,1,I),quantity:1}),w(),window.updateCartDisplay&&window.updateCartDisplay()}),t.parentNode.insertBefore(i,t.nextSibling)}function E(){let t=document.getElementById("cart-items-list"),e=document.getElementById("cart-count");if(!t)return;let{minOrder:n,freeShipping:i}=S(),{subTotal:r,discountTotal:s,total:c}=T();setTimeout(N,0);let a=document.getElementById("cart-progress-sticky");if(a)if(c===0)a.innerHTML="";else if(c<n){let o=Math.min(c/n*100,100);a.innerHTML=`
                <div style="padding:14px 20px;background:linear-gradient(135deg,#fff1f2,#ffe4e6);border-bottom:1px solid #fecdd3;">
                    <div style="font-size:12px;color:#9f1239;font-weight:800;display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span>\u26A0\uFE0F Minimum sipari\u015F i\xE7in eksik</span>
                        <span>\u20BA${(n-c).toLocaleString("tr-TR")}</span>
                    </div>
                    <div style="width:100%;height:6px;background:#fecdd3;border-radius:10px;overflow:hidden;">
                        <div style="width:${o}%;height:100%;background:linear-gradient(90deg,#f43f5e,#e11d48);border-radius:10px;transition:width 0.5s;"></div>
                    </div>
                </div>`}else if(c<i){let o=Math.min(c/i*100,100);a.innerHTML=`
                <div style="padding:14px 20px;background:linear-gradient(135deg,#fefce8,#fef9c3);border-bottom:1px solid #fde047;">
                    <div style="font-size:12px;color:#854d0e;font-weight:800;display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span>\u{1F680} \xDCcretsiz kargo i\xE7in eksik</span>
                        <span>\u20BA${(i-c).toLocaleString("tr-TR")}</span>
                    </div>
                    <div style="width:100%;height:6px;background:rgba(0,0,0,0.1);border-radius:10px;overflow:hidden;">
                        <div style="width:${o}%;height:100%;background:linear-gradient(90deg,#f59e0b,#d97706);border-radius:10px;transition:width 0.5s;"></div>
                    </div>
                </div>`}else a.innerHTML=`
                <div style="padding:14px 20px;background:linear-gradient(135deg,#f0fdf4,#dcfce7);border-bottom:1px solid #bbf7d0;text-align:center;">
                    <span style="font-size:14px;color:#166534;font-weight:900;">\u{1F389} KARGO B\u0130ZDEN! \xDCcretsiz teslimat kazand\u0131n\u0131z.</span>
                </div>`;if(t.innerHTML="",f().length===0){t.innerHTML=`
            <div style="text-align:center;padding:80px 20px;color:#cbd5e1;">
                <div style="font-size:60px;margin-bottom:16px;">\u{1F6D2}</div>
                <p style="font-weight:800;font-size:15px;color:#94a3b8;">Sepetiniz bo\u015F</p>
                <p style="font-size:13px;color:#cbd5e1;margin-top:6px;">\xDCr\xFCnleri ke\u015Ffetmek i\xE7in al\u0131\u015Fveri\u015Fe ba\u015Flay\u0131n</p>
            </div>`,e&&(e.style.display="none"),D(0,0,0);return}f().forEach(o=>{let l=document.createElement("div");if(l.dataset.cartItemId=o.id,o.isPackage){l.className="cart-item-card";let d=o.packageItems.reduce((g,m)=>g+parseFloat(m.price)*m.quantity,0)*(1-(o.discount||0)/100)*o.quantity;l.innerHTML=`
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
                        <div style="font-size:17px;font-weight:900;color:var(--primary);">\u20BA${d.toLocaleString("tr-TR",{minimumFractionDigits:2})}</div>
                        <button onclick="removeFromCart('${o.id}')" class="trash-btn">\u{1F5D1}</button>
                    </div>
                </div>`}else if(o.isConcept){let d=(parseFloat(o.price)||0)*(o.quantity||1);l.style.cssText=`
                background: linear-gradient(145deg, #fffdf5, #fef9e7);
                border-radius: 20px;
                margin-bottom: 14px;
                border: 2px solid transparent;
                background-clip: padding-box;
                position: relative;
                overflow: visible;
                box-shadow: 0 8px 32px rgba(212,175,55,0.2);
            `,l.style.background="linear-gradient(145deg, #fffdf5, #fef9e7)",l.style.outline="2px solid #d4af37",l.style.outlineOffset="0px",l.style.borderRadius="20px",l.style.marginBottom="14px",l.style.position="relative",l.style.overflow="visible",l.style.boxShadow="0 8px 32px rgba(212,175,55,0.25), inset 0 1px 0 rgba(255,255,255,0.8)";let g=o.logo&&o.logo.startsWith("data:application/pdf"),m=o.logo?`<div style="margin-top:10px;">
                    <div style="font-size:10px;font-weight:800;color:#b8860b;margin-bottom:4px;text-transform:uppercase;"><i class="fas fa-check-circle" style="color:#22c55e;"></i> Y\xFCklenen Dosya:</div>
                    ${g?`<div style="display:flex;align-items:center;gap:6px;background:rgba(239,68,68,0.1);border-radius:8px;padding:6px 10px;border:1px solid rgba(239,68,68,0.3);">
                               <i class="fas fa-file-pdf" style="color:#ef4444;font-size:18px;"></i>
                               <span style="font-size:11px;color:#d4af37;word-break:break-all;">${o.logoName||"logo.pdf"}</span>
                           </div>`:`<img src="${o.logo}" style="max-width:80px;max-height:50px;object-fit:contain;border-radius:8px;border:1px solid rgba(212,175,55,0.3);">`}
                   </div>`:'<div style="margin-top:8px;font-size:10px;color:#d4af37;font-style:italic;"><i class="fas fa-upload"></i> Logo hen\xFCz y\xFCklenmedi</div>';l.innerHTML=`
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

                            ${m}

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
                            ">\u20BA${d.toLocaleString("tr-TR",{minimumFractionDigits:2})}</div>
                            <div style="font-size:10px;color:#b8860b;margin-top:2px;">adet ba\u015F\u0131na</div>
                            <button onclick="removeFromCart('${o.id}')" style="
                                background:none;border:none;cursor:pointer;font-size:16px;
                                opacity:0.5;transition:opacity 0.2s;display:block;margin:8px 0 0 auto;
                            " onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.5'">\u{1F5D1}</button>
                        </div>
                    </div>
                </div>`}else{l.className="cart-item-card";let d=parseFloat(o.price)*o.quantity;l.innerHTML=`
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
                        <div style="font-size:17px;font-weight:900;color:var(--primary);">\u20BA${d.toLocaleString("tr-TR",{minimumFractionDigits:2})}</div>
                        <button onclick="removeFromCart('${o.id}')" class="trash-btn">\u{1F5D1}</button>
                    </div>
                </div>`}t.appendChild(l)}),D(r,s,c);let u=f().reduce((o,l)=>o+l.quantity,0);e&&(e.textContent=u,e.style.display=u>0?"flex":"none")}function D(t,e,n){let i=document.getElementById("cart-total-price-area");if(!i)return;let r=M(n),s=n+r,c=Math.round((s-s/1.2)*100)/100;i.innerHTML=`
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:#64748b;font-size:13px;">
            <span>\xDCr\xFCnler (ara toplam)</span>
            <span>\u20BA${t.toLocaleString("tr-TR",{minimumFractionDigits:2})}</span>
        </div>
        ${e>0?`
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:#16a34a;font-size:13px;font-weight:700;">
            <span>\u{1F381} \u0130ndirim</span>
            <span>\u2212\u20BA${e.toLocaleString("tr-TR",{minimumFractionDigits:2})}</span>
        </div>`:""}
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:#475569;font-size:13px;">
            <span>\xDCr\xFCn tutar\u0131</span>
            <span>\u20BA${n.toLocaleString("tr-TR",{minimumFractionDigits:2})}</span>
        </div>
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:${r>0?"#dc2626":"#16a34a"};font-size:13px;font-weight:700;">
            <span>${r>0?"\u{1F69A} Kargo":"\u{1F389} Kargo (\xDCcretsiz)"}</span>
            <span>${r>0?"\u20BA"+r.toLocaleString("tr-TR"):"\xDCcretsiz"}</span>
        </div>
            <div style="display:flex;justify-content:space-between;color:var(--primary);font-weight:900;font-size:18px;margin-top:10px;padding-top:10px;border-top:2px solid #f1f5f9;">
                <span>\xD6DENECEK TOPLAM</span>
                <span style="font-weight:900;font-size:22px;color:var(--primary);">\u20BA${s.toLocaleString("tr-TR",{minimumFractionDigits:2})}</span>
            </div>
            ${n>0?`<label class="checkout-consent"><input type="checkbox" id="checkout-consent" ${window.asmaliConsent?"checked":""} onchange="window.asmaliConsent=this.checked">
                <span><a href="mesafeli-satis.html" target="_blank">\xD6n bilgilendirmeyi ve mesafeli sat\u0131\u015F s\xF6zle\u015Fmesini</a> okudum, kabul ediyorum. <a href="kvkk.html" target="_blank">KVKK ayd\u0131nlatma metni</a></span></label>
            <div id="checkout-options">
                <button type="button" onclick="whatsappCheckout()">
                    <i class="fab fa-whatsapp" aria-hidden="true"></i>
                    <span>WhatsApp ile sipari\u015F ver</span>
                </button>
                ${S().cardPayment?`<button type="button" onclick="payWithPayTR()">
                    <i class="fas fa-credit-card" aria-hidden="true"></i>
                    <span>Kredi Kart\u0131</span>
                </button>`:""}
            </div>`:""}
`}function q(t){if(!t)return;let e=document.getElementById("open-cart-modal");if(!e)return;let n=t.cloneNode(!0),i=t.getBoundingClientRect(),r=e.getBoundingClientRect();Object.assign(n.style,{position:"fixed",left:i.left+"px",top:i.top+"px",width:"80px",height:"80px",zIndex:"100000",pointerEvents:"none",transition:"all 0.75s cubic-bezier(0.19, 1, 0.22, 1)",borderRadius:"12px",objectFit:"contain"}),document.body.appendChild(n),requestAnimationFrame(()=>{n.style.transform=`translate(${r.left-i.left}px, ${r.top-i.top}px) scale(0.1)`,n.style.opacity="0.4"}),setTimeout(()=>{n.remove(),e.classList.add("shake"),setTimeout(()=>e.classList.remove("shake"),500)},750)}var p={products:[],packages:[],campaigns:[],lang:localStorage.getItem("lang")||"tr",category:"T\xFCm\xFC",page:1};window.onCardQuantities=window.onCardQuantities||{};function C(t,e,n){let i=p.products.find(d=>String(d.id)===String(t)),r=i?.name_tr||e||"\xDCr\xFCn",s=parseFloat(i?.price??n),c=i?.image||"images/bardak.png";if(isNaN(s))return;let a=null,u=document.getElementById("product-detail-modal");u&&u.style.display==="block"&&(a=document.getElementById("detail-img")),a||(a=document.querySelector(`.add-to-cart[onclick*="'${t}'"]`)?.closest(".product-card")?.querySelector("img")),a&&q(a);let o=f(),l=o.find(d=>String(d.id)===String(t));l?l.quantity++:o.push({id:String(t),name:r,image:c,price:s,quantity:1}),w(),E(),document.body.classList.add("cart-open")}function F(t){let e=p.packages.find(u=>String(u.id)===String(t));if(!e)return;let i=(e.items||"").split(",").map(u=>u.trim()).map(u=>{let o=p.products.find(d=>String(d.id)===u);if(!o)return null;let l=window.onCardQuantities[`${t}-${o.id}`]||1;return{id:o.id,name:o.name_tr,price:o.price,image:o.image,quantity:l}}).filter(Boolean),s=document.querySelector(`button[onclick*="addPackageToCart('${t}')"]`)?.closest(".package-card")?.querySelector("img");s&&q(s);let c=f(),a=c.findIndex(u=>String(u.id)===String(e.id));a>-1?e.name.toLowerCase().includes("s\xFCper")?(c[a].packageItems=i,c[a].quantity=1):c[a].quantity++:c.push({id:String(e.id),name:e.name,image:e.image||"images/bardak.png",discount:e.discount||0,quantity:1,isPackage:!0,packageItems:i}),w(),E(),document.body.classList.add("cart-open")}function _(){window.addToCartByMatch=t=>{let e=p.products.find(n=>n.name_tr.toLowerCase().includes(t.toLowerCase()));return e?(C(e.id,e.name_tr,e.price),{success:!0,name:e.name_tr,id:String(e.id)}):{success:!1}}}async function P(){try{let[t,e,n]=await Promise.all([fetch("/api/products"),fetch("/api/packages"),fetch("/api/campaigns")]),[i,r,s]=await Promise.all([t.json(),e.json(),n.json()]);Array.isArray(i)&&i.length&&(p.products=i),Array.isArray(r)&&(p.packages=r),Array.isArray(s)&&(p.campaigns=s),window.asmaliCatalog={products:p.products,campaigns:p.campaigns}}catch(t){console.warn("Veri y\xFCkleme hatas\u0131:",t.message)}}function j({syncCartPrices:t,renderProducts:e,renderPackages:n}){let i=null,r=null;async function s(){if(!document.hidden)try{let u=await fetch("/api/settings?type=last-update&t="+Date.now());if(!u.ok)return;let o=await u.json();if(i===null){i=o.time;return}o.time!==i&&(i=o.time,await P(),t(),e(),n())}catch{}}function c(){r||(s(),r=setInterval(s,2e4))}function a(){r&&(clearInterval(r),r=null)}document.addEventListener("visibilitychange",()=>{document.hidden?a():c()}),c()}function H(t){R(),document.getElementById("lang-toggle")?.addEventListener("click",e=>{e.preventDefault(),p.lang=p.lang==="tr"?"en":"tr",localStorage.setItem("lang",p.lang),R(),t?.()})}function R(){let t=document.getElementById("lang-toggle");t&&(t.textContent=p.lang==="tr"?"EN":"TR"),document.querySelectorAll("[data-tr]").forEach(e=>{let n=e.getAttribute(`data-${p.lang}`);n&&(e.textContent=n)}),document.querySelectorAll("[data-tr-placeholder]").forEach(e=>{let n=p.lang==="tr"?e.getAttribute("data-tr-placeholder"):e.getAttribute("data-en-placeholder");n&&(e.placeholder=n)})}function $(){return p.lang==="en"}function O(t){return"\u20BA"+Number(t).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})}function lt(t){let e=`${t.name||""} ${t.id||""} ${t.description||""}`.toLowerCase();return/düğün|dugun|wedding|gelin|damat/.test(e)}function z(){let t=document.getElementById("packages-container");if(!t)return;let e=$(),n=p.packages.filter(r=>r.published).sort((r,s)=>(r.order||0)-(s.order||0)),i=document.getElementById("paketler");i&&(i.hidden=n.length===0),t.innerHTML="",n.forEach(r=>{let s=(r.items||"").split(",").map(l=>l.trim()).filter(Boolean),c=0;s.forEach(l=>{let d=p.products.find(g=>String(g.id)===l);d&&(c+=parseFloat(d.price))});let a=c*(1-(r.discount||0)/100),u=s.length===3?"package-items-grid items-3":"package-items-grid",o=document.createElement("div");o.className=lt(r)?"package-card package-card--wedding":"package-card",o.innerHTML=`
                <div class="package-card-badge">%${r.discount||0} \u0130ND\u0130R\u0130M</div>
                <div class="package-card-head">
                    <img src="${r.image||"images/bardak.png"}" alt="">
                    <div>
                        <h3>${r.name}</h3>
                        ${r.description?`<p>${r.description}</p>`:""}
                    </div>
                </div>
                <div class="${u}">
                    ${s.map(l=>{let d=p.products.find(at=>String(at.id)===l);if(!d)return"";let g=`${r.id}-${d.id}`,m=window.onCardQuantities[g]||1,k=e&&d.name_en||d.name_tr;return`
                            <div class="package-item">
                                <img src="${d.image||"images/bardak.png"}" alt="">
                                <span class="package-item-name">${k}</span>
                                <div class="package-item-qty">
                                    <button type="button" class="qty-btn" onclick="adjustPkgQty('${r.id}','${d.id}',-1)" aria-label="Azalt">\u2212</button>
                                    <span class="qty-value" id="qty-${g}">${m}</span>
                                    <button type="button" class="qty-btn" onclick="adjustPkgQty('${r.id}','${d.id}',1)" aria-label="Art\u0131r">+</button>
                                </div>
                            </div>`}).join("")}
                </div>
                <div class="package-footer">
                    <div class="package-price-block">
                        <div class="package-price" id="pkg-price-${r.id}">${O(a)}</div>
                        <div class="package-price-note">Set avantaj\u0131yla tasarruf edin!</div>
                    </div>
                    <button type="button" class="btn-primary package-add-btn" onclick="addPackageToCart('${r.id}')">
                        <i class="fas fa-cart-plus"></i> ${e?"Buy Set":"Paketi Sepete Ekle"}
                    </button>
                </div>`,t.appendChild(o)})}function K(t,e,n){let i=`${t}-${e}`;window.onCardQuantities[i]=Math.max(1,(window.onCardQuantities[i]||1)+n);let r=document.getElementById(`qty-${i}`);r&&(r.textContent=window.onCardQuantities[i]);let s=p.packages.find(u=>String(u.id)===String(t));if(!s)return;let c=0;(s.items||"").split(",").map(u=>u.trim()).forEach(u=>{let o=p.products.find(l=>String(l.id)===u);o&&(c+=parseFloat(o.price)*(window.onCardQuantities[`${t}-${o.id}`]||1))});let a=document.getElementById(`pkg-price-${t}`);a&&(a.textContent=O(c*(1-(s.discount||0)/100)))}function Q(){document.querySelector(".detail-close")?.addEventListener("click",()=>{document.getElementById("product-detail-modal").style.display="none"})}function U(t){let e=p.products.find(i=>String(i.id)===String(t));if(!e)return;let n=$();document.getElementById("detail-img").src=e.image||"images/bardak.png",document.getElementById("detail-title").textContent=n&&e.name_en||e.name_tr,document.getElementById("detail-price").textContent="\u20BA"+parseFloat(e.price).toLocaleString("tr-TR",{minimumFractionDigits:2}),document.getElementById("detail-desc").textContent=n?e.description_en||e.description_tr||"":e.description_tr||"",document.getElementById("detail-add-btn").onclick=()=>{C(e.id,e.name_tr,e.price),document.getElementById("product-detail-modal").style.display="none"},document.getElementById("product-detail-modal").style.display="block"}function J(){let t=document.getElementById("profile-modal");document.getElementById("open-profile-modal")?.addEventListener("click",()=>{t.style.display="block"}),document.querySelector(".profile-close")?.addEventListener("click",()=>{t.style.display="none"}),document.getElementById("profile-form")?.addEventListener("submit",n=>{n.preventDefault(),localStorage.setItem("asmali_user_data",JSON.stringify({name:document.getElementById("user-name").value,phone:document.getElementById("user-phone").value,address:document.getElementById("user-address").value})),t.style.display="none"});let e=JSON.parse(localStorage.getItem("asmali_user_data")||"{}");e.name&&(document.getElementById("user-name").value=e.name),e.phone&&(document.getElementById("user-phone").value=e.phone),e.address&&(document.getElementById("user-address").value=e.address),window.addEventListener("click",n=>{n.target===t&&(t.style.display="none");let i=document.getElementById("product-detail-modal");n.target===i&&(i.style.display="none")})}var G={active:"Standart",hot:"F\u0131rsat",discount:"\u0130ndirimli",oos:"Stok D\u0131\u015F\u0131"};function h(){let t=document.getElementById("products-container");if(!t)return;let e=$(),n=p.category==="T\xFCm\xFC"?p.products:p.products.filter(s=>(G[s.status]||"Standart")===p.category),i=Math.max(1,Math.ceil(n.length/6));p.page>i&&(p.page=1);let r=n.slice((p.page-1)*6,p.page*6);if(dt(),t.innerHTML="",!r.length){t.innerHTML=`<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text-muted);">
                <i class="fas fa-box-open fa-3x" style="opacity:.3;margin-bottom:15px;display:block;"></i>
                Bu kategoride \xFCr\xFCn bulunamad\u0131.
            </div>`,W(i);return}r.forEach(s=>{let c=e&&s.name_en||s.name_tr,a=s.status==="oos",u=p.campaigns.find(d=>String(d.id)===String(s.campaign_id)),o="";s.status==="hot"&&!u&&(o='<div class="hot-badge"><i class="fas fa-fire"></i> FIRSAT</div>'),a&&(o='<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-15deg);background:rgba(0,0,0,0.8);color:white;padding:10px 20px;font-weight:900;z-index:30;border-radius:10px;border:2px solid #ef4444;font-size:14px;">T\xDCKEND\u0130</div>');let l=document.createElement("div");l.className="product-card"+(a?" oos-card":""),l.style.position="relative",l.innerHTML=`
                <img src="${s.image||"images/bardak.png"}" alt="${c}" class="product-img" loading="lazy"
                     width="400" height="280"
                     style="${a?"filter:grayscale(1) opacity(.5);":"cursor:pointer;"}"
                     onclick="${a?"":`openProductDetail('${s.id}')`}">
                ${o}
                <div class="product-info">
                    <h3 class="product-title" style="${a?"":"cursor:pointer;"}"
                        onclick="${a?"":`openProductDetail('${s.id}')`}">${c}</h3>
                    <div class="product-price">
                        ${(()=>{let d=b(s,1,p.campaigns),g=parseFloat(s.price),m=Math.max(parseFloat(s.old_price)||0,d<g?g:0);return(m>d?`<span style="text-decoration:line-through;font-size:14px;color:#94a3b8;margin-right:5px;">\u20BA${m.toLocaleString("tr-TR")}</span>`:"")+"\u20BA"+d.toLocaleString("tr-TR",{minimumFractionDigits:2})})()}
                    </div>
                    <div class="product-actions" style="${a?"pointer-events:none;opacity:.5;":""}">
                        <button class="add-to-cart" ${a?"disabled":""}
                                onclick="addToCart('${s.id}','${s.name_tr.replace(/'/g,"\\'")}',${s.price})">
                            <i class="fas fa-shopping-cart"></i>
                            ${a?"Stok Yok":e?"Add to Cart":"Sepete Ekle"}
                        </button>
                        <button class="inspect-btn" onclick="openProductDetail('${s.id}')">
                            <i class="fas fa-expand-alt"></i>
                        </button>
                    </div>
                </div>`,t.appendChild(l)}),W(i)}function dt(){let t=document.getElementById("product-category-nav");if(!t)return;let e=["T\xFCm\xFC",...new Set(p.products.map(n=>G[n.status]||"Standart"))];t.innerHTML=e.map(n=>`
            <button onclick="filterCategory('${n}')" style="
                padding:9px 22px;border-radius:50px;cursor:pointer;font-weight:700;font-size:14px;transition:.2s;
                border:2px solid ${n===p.category?"var(--primary)":"var(--border)"};
                background:${n===p.category?"var(--primary)":"transparent"};
                color:${n===p.category?"white":"var(--text)"};">${n}
            </button>`).join("")}function V(t){p.category=t,p.page=1,h()}function W(t){let e=document.getElementById("product-pagination");if(e){if(t<=1){e.innerHTML="";return}e.innerHTML=Array.from({length:t},(n,i)=>i+1).map(n=>`
            <button onclick="_page=${n};renderProducts()" style="
                width:42px;height:42px;border-radius:50%;cursor:pointer;font-weight:800;font-size:15px;transition:.2s;
                border:2px solid ${n===p.page?"var(--primary)":"var(--border)"};
                background:${n===p.page?"var(--primary)":"transparent"};
                color:${n===p.page?"white":"var(--text)"};">${n}
            </button>`).join("")}}var y=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),Y=t=>{try{return new Date(t+"T12:00:00").toLocaleDateString("tr-TR",{month:"long",year:"numeric"})}catch{return""}};function pt(t,e){let n=e,i=document.createElement("div");i.className="ref-lightbox";let r=()=>{let a=t[n];i.innerHTML=`<button class="ref-x" aria-label="Kapat">\xD7</button>
            ${t.length>1?'<button class="ref-nav ref-prev" aria-label="\xD6nceki">\u2039</button><button class="ref-nav ref-next" aria-label="Sonraki">\u203A</button>':""}
            <figure><img src="${y(a.image)}" alt="${y(a.name)}"><figcaption><b>${y(a.name)}</b>${a.note?` \u2014 ${y(a.note)}`:""}${a.date?` \xB7 ${y(Y(a.date))}`:""}</figcaption></figure>`},s=()=>{i.remove(),document.removeEventListener("keydown",c)},c=a=>{a.key==="Escape"&&s(),a.key==="ArrowRight"&&(n=(n+1)%t.length,r()),a.key==="ArrowLeft"&&(n=(n-1+t.length)%t.length,r())};i.addEventListener("click",a=>{a.target.closest(".ref-prev")?(n=(n-1+t.length)%t.length,r()):a.target.closest(".ref-next")?(n=(n+1)%t.length,r()):(a.target===i||a.target.closest(".ref-x"))&&s()}),document.addEventListener("keydown",c),r(),document.body.appendChild(i)}async function X(t={}){let{before:e="footer",id:n="referanslar",title:i="Bizi Tercih Edenler",subtitle:r="Birlikte \xE7al\u0131\u015Ft\u0131\u011F\u0131m\u0131z markalar ve hayata ge\xE7irdi\u011Fimiz \xF6zel tasar\u0131mlar"}=t;try{let s=await fetch("/api/references"),c=s.ok?await s.json():[];if(c=(Array.isArray(c)?c:[]).filter(l=>l.image&&l.active!==!1),document.getElementById(n))return;if(!c.length){t.collection&&await ut(t.collection);return}let a=document.createElement("section");a.className="container ref-section",a.id=n,a.innerHTML=`<div class="ref-head"><span class="ref-eyebrow">\u2726 ${c.length} SE\xC7ME \xC7ALI\u015EMA \u2726</span><h2 class="section-title">${y(i)}</h2><p>${y(r)}</p></div>
            <div class="ref-masonry">${c.map((l,d)=>`
                <figure class="ref-tile" data-i="${d}" tabindex="0"><img src="${y(l.image)}" alt="${y(l.name)}" loading="lazy" decoding="async">
                <figcaption><b>${y(l.name)}</b>${l.note?`<span>${y(l.note)}</span>`:""}${l.date?`<small>${y(Y(l.date))}</small>`:""}</figcaption></figure>`).join("")}</div>`;let u=l=>{let d=l.target.closest(".ref-tile");d&&(l.type==="click"||l.key==="Enter")&&pt(c,+d.dataset.i)};a.addEventListener("click",u),a.addEventListener("keydown",u);let o=document.querySelector(e);(o?o.parentNode:document.body).insertBefore(a,o||null)}catch{}}async function ut({before:t}){let e=await fetch("/api/concepts"),n=e.ok?await e.json():[],i=(Array.isArray(n)?n:[]).filter(c=>c.published!==!1&&c.base_image);if(!i.length||document.getElementById("konsept-koleksiyon"))return;let r=document.createElement("section");r.className="container col-hero",r.id="konsept-koleksiyon",r.innerHTML=`<div class="col-copy"><span class="ref-eyebrow">\u2726 KONSEPT KOLEKS\u0130YONU \u2726</span>
        <h1>Her \xF6zel an\u0131n bir <em>barda\u011F\u0131</em> var</h1>
        <p>D\xFC\u011F\xFCnden do\u011Fum g\xFCn\xFCne, y\u0131lba\u015F\u0131ndan kurumsal etkinliklere \u2014 logonuz ve tasar\u0131m\u0131n\u0131zla ki\u015Fiye \xF6zel bask\u0131l\u0131 karton bardaklar.</p>
        <ul class="col-perks"><li><i class="fas fa-palette"></i> Size \xF6zel bask\u0131</li><li><i class="fas fa-shield-heart"></i> G\u0131daya uygun karton</li><li><i class="fas fa-eye"></i> \xDCretim \xF6ncesi kontrol</li><li><i class="fab fa-whatsapp"></i> WhatsApp tasar\u0131m deste\u011Fi</li></ul></div>
        <div class="col-tiles">${i.slice(0,4).map((c,a)=>`
            <a class="col-tile t${a}" href="#cat-${y(c.id)}" style="--c:${y(c.theme_color||"#b3261e")}">
                <img src="${y(c.base_image)}" alt="${y(c.name)}" loading="${a<2?"eager":"lazy"}" decoding="async">
                <span><b>${y(c.name)}</b><small>${c.price?"\u20BA"+y(c.price)+"'den ba\u015Flayan":"\xD6zel fiyat"}</small></span></a>`).join("")}</div>`;let s=document.querySelector(t);(s?s.parentNode:document.body).insertBefore(r,s||null),r.querySelectorAll(".col-tile").forEach(c=>c.addEventListener("click",a=>{let u=document.getElementById(c.getAttribute("href").slice(1))||document.querySelector(`[data-concept-id="${c.getAttribute("href").slice(5)}"]`);u&&(a.preventDefault(),u.scrollIntoView({behavior:"smooth",block:"start"}))}))}function Z(){let t=document.getElementById("search-bar"),e=document.getElementById("search-input"),n=document.getElementById("search-count");function i(){t.classList.remove("active"),e.value="",n&&(n.textContent=""),h()}document.getElementById("open-search")?.addEventListener("click",()=>{t.classList.add("active"),e.value="",n&&(n.textContent=""),setTimeout(()=>e.focus(),50)}),document.getElementById("close-search")?.addEventListener("click",i),document.addEventListener("keydown",s=>{s.key==="Escape"&&t.classList.contains("active")&&i()});let r=new URLSearchParams(location.search).get("ara");r&&window.addEventListener("asmali:products",()=>{t.classList.add("active"),e.value=r,e.dispatchEvent(new Event("input"))},{once:!0}),e?.addEventListener("input",()=>{let s=e.value.toLocaleLowerCase("tr").trim(),c=document.querySelectorAll(".product-card"),a=0;c.forEach(u=>{let o=u.querySelector(".product-title")?.textContent.toLocaleLowerCase("tr")||"",l=!s||o.includes(s);u.style.display=l?"":"none",l&&a++}),n&&(n.textContent=s?`${a} sonu\xE7`:"")})}var v=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),gt=t=>{try{return new Date(t+"T12:00:00").toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"})}catch{return""}};function tt(){let t=document.querySelector(".slider"),e=t&&t.querySelector(".slides");if(!t||!e)return;let n=0,i=0,r=null;function s(d){e.innerHTML=d.map((g,m)=>`
            <div class="slide story-slide">
                <div class="story-bg" style="background-image:url('${v(g.image)}')"></div>
                <img src="${v(g.image)}" alt="${v(g.title)}" ${m===0?'fetchpriority="high"':'loading="lazy"'} decoding="async">
                ${g.date?`<span class="story-date"><i class="far fa-calendar"></i> ${gt(g.date)}</span>`:""}
                ${g.title||g.text||g.link?`<div class="story-caption">
                    ${g.title?`<h2>${v(g.title)}</h2>`:""}${g.text?`<p>${v(g.text)}</p>`:""}
                    ${g.link&&/^(https?:\/\/|\/|#|[a-z0-9-]+(\.html)?$)/i.test(g.link)?`<a href="${v(g.link)}" class="btn">${v(g.btn||"\u0130ncele")}</a>`:""}
                </div>`:""}
            </div>`).join("")}function c(){let d=t.querySelector(".slider-nav");d||(d=document.createElement("div"),d.className="slider-nav",t.appendChild(d)),d.innerHTML=Array.from({length:i},(g,m)=>`<button type="button" class="slider-dot" aria-label="${m+1}. slayt"><i></i></button>`).join(""),d.querySelectorAll(".slider-dot").forEach((g,m)=>g.addEventListener("click",()=>a(m)))}function a(d){n=(d+i)%i,e.style.transform=`translateX(-${n*100}%)`,t.querySelectorAll(".slider-dot").forEach((g,m)=>{g.classList.toggle("done",m<n),g.classList.toggle("active",m===n);let k=g.querySelector("i");k&&(k.style.animation="none",k.offsetWidth,k.style.animation=m===n?"storyfill 8s linear forwards":"none")}),clearTimeout(r),i>1&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&(r=setTimeout(()=>a(n+1),8e3))}let u=null;t.addEventListener("touchstart",d=>{u=d.touches[0].clientX},{passive:!0}),t.addEventListener("touchend",d=>{if(u===null)return;let g=d.changedTouches[0].clientX-u;Math.abs(g)>40&&a(n+(g<0?1:-1)),u=null});let o=()=>{i=e.children.length,i&&(c(),a(0))},l=new Date().toISOString().slice(0,10);fetch("/api/slides").then(d=>d.ok?d.json():[]).then(d=>{d=(Array.isArray(d)?d:[]).filter(g=>g.image&&g.active!==!1&&(!g.end||g.end>=l)&&(!g.start||g.start<=l)),d.length?(s(d),i=d.length,c(),a(0)):o()}).catch(o)}function et(){let t=!1,e=f().map(n=>{if(n.isConcept||n.isPackage)return n;let i=p.products.find(r=>String(r.id)===String(n.id));if(i){let r=b(i,n.quantity||1,p.campaigns);if(!isNaN(r)&&r!==parseFloat(n.price))return t=!0,{...n,price:r}}return n});e=e.map(n=>{if(!n.isPackage||!Array.isArray(n.packageItems))return n;let i=!1,r=n.packageItems.map(s=>{let c=p.products.find(a=>String(a.id)===String(s.id));if(c){let a=parseFloat(c.price);if(!isNaN(a)&&a!==parseFloat(s.price))return i=!0,{...s,price:a}}return s});return i?(t=!0,{...n,packageItems:r}):n}),t&&(B(e),E())}function nt(){let t=document.getElementById("theme-toggle");t&&(localStorage.getItem("theme")==="dark"&&(document.documentElement.setAttribute("data-theme","dark"),t.classList.replace("fa-moon","fa-sun")),t.addEventListener("click",()=>{let e=document.documentElement.getAttribute("data-theme")==="dark";document.documentElement.toggleAttribute("data-theme",!e),e?(document.documentElement.removeAttribute("data-theme"),localStorage.setItem("theme","light"),t.classList.replace("fa-sun","fa-moon")):(document.documentElement.setAttribute("data-theme","dark"),localStorage.setItem("theme","dark"),t.classList.replace("fa-moon","fa-sun"))}))}async function mt(){try{let{freeShipping:t}=await(await fetch("/api/settings")).json(),e=document.getElementById("strip-shipping");if(!e||!(t>0))return;e.querySelector("span").textContent=`\u20BA${Number(t).toLocaleString("tr-TR")} \xFCzeri \xFCcretsiz kargo`,e.hidden=!1}catch{}}document.addEventListener("DOMContentLoaded",async()=>{nt(),H(()=>{h(),z()}),tt(),X(),J(),Z(),Q(),_(),await P(),h(),z(),window.dispatchEvent(new Event("asmali:products")),mt(),j({syncCartPrices:et,renderProducts:h,renderPackages:z})});Object.assign(window,{addToCart:C,addPackageToCart:F,openProductDetail:U,filterCategory:V,adjustPkgQty:K,renderProducts:h});Object.defineProperty(window,"_page",{get:()=>p.page,set:t=>{p.page=t}});})();
