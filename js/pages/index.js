(()=>{function it(t,e,a=Date.now()){if(!t?.campaign_id||!Array.isArray(e))return null;let n=e.find(s=>String(s.id)===String(t.campaign_id));if(!n)return null;let o=Number(n.percent)||0;return o<=0||o>90||n.start&&a<new Date(n.start+"T00:00:00").getTime()||n.end&&a>new Date(n.end+"T23:59:59").getTime()?null:n}function b(t,e,a,n){let o=Number(t.price)||0,s=it(t,a,n);s&&(o*=1-Number(s.percent)/100);let c=Number(t.bulk_threshold)||0,i=Number(t.bulk_rate)||0;return c>0&&i>0&&i<=90&&e>=c&&(o*=1-i/100),Math.round(o*100)/100}typeof window<"u"&&(window.moderraCart||(window.moderraCart=JSON.parse(localStorage.getItem("cart")||"[]").map(t=>({...t,price:isNaN(parseFloat(t.price))||parseFloat(t.price)<=0?15:parseFloat(t.price)}))));function m(){return typeof window<"u"?window.moderraCart:(global.moderraCart||(global.moderraCart=JSON.parse(localStorage.getItem("cart")||"[]").map(t=>({...t,price:isNaN(parseFloat(t.price))||parseFloat(t.price)<=0?15:parseFloat(t.price)}))),global.moderraCart)}function B(t){typeof window<"u"?window.moderraCart=t:global.moderraCart=t,w()}function w(){let t=m();typeof window<"u"&&localStorage.setItem("cart",JSON.stringify(t))}function $(){try{let t=localStorage.getItem("moderra_settings")||localStorage.getItem("settings");if(t)return JSON.parse(t)}catch{}return{minOrder:500,freeShipping:1e3}}function rt(){let t=typeof window<"u"&&window.moderraCatalog;!t||!Array.isArray(t.products)||m().forEach(e=>{if(e.isConcept||e.isPackage)return;let a=t.products.find(n=>String(n.id)===String(e.id));a&&(e.price=b(a,e.quantity||1,t.campaigns||[]))})}function T(){rt();let t=0,e=0;m().forEach(n=>{let o=parseFloat(n.price)||0;if(n.isPackage&&Array.isArray(n.packageItems)){let s=n.packageItems.reduce((c,i)=>c+(parseFloat(i.price)||0)*(i.quantity||1),0);t+=s*(n.quantity||1),e+=s*(n.quantity||1)*((parseFloat(n.discount)||0)/100)}else t+=o*(n.quantity||1)});let a=Math.max(0,t-e);return{subTotal:t,discountTotal:e,total:a}}function M(t){let{freeShipping:e}=$();return t<e?150:0}var L=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),ot=[{has:/bardak|cup/i,want:[/karıştırıcı|kaşık|stirrer|spoon/i,"\xC7ay/kahve kar\u0131\u015Ft\u0131rmak i\xE7in laz\u0131m olur \u{1F944}"],more:[[/kapak|lid/i,"S\u0131cak servis i\xE7in kapak \u015Fart \u2615"],[/tutucu|sleeve|kılıf/i,"Elin yanmas\u0131n diye tutucu \u{1F44C}"],[/peçete|napkin/i,"Pe\xE7ete ile servis tamam \u{1F9FB}"]]},{has:/tabak|plate/i,want:[/çatal|bıçak|fork|knife|kaşık/i,"Taba\u011F\u0131n yan\u0131na \xE7atal-b\u0131\xE7ak \u{1F37D}\uFE0F"],more:[[/peçete|napkin/i,"Pe\xE7ete de laz\u0131m olur \u{1F9FB}"]]},{has:/kutu|box|ambalaj/i,want:[/poşet|bag|etiket|sticker/i,"Paketi tamamlayan po\u015Fet/etiket \u{1F381}"],more:[]}],h=null,I=[];async function st(){if(h)return;let t=window.moderraCatalog;if(t&&Array.isArray(t.products)){h=t.products,I=t.campaigns||[];return}try{let[e,a]=await Promise.all([fetch("/api/products"),fetch("/api/campaigns")]);h=e.ok?await e.json():[],I=a.ok?await a.json():[]}catch{h=[]}}function ct(t,e){let a=new Set(m().map(i=>String(i.id))),n=m().map(i=>String(i.name||"")),o=[],s=new Set,c=(i,p)=>{i&&!a.has(String(i.id))&&!s.has(i.id)&&i.status!=="oos"&&(s.add(i.id),o.push({p:i,why:p}))};if(ot.forEach(i=>{n.some(p=>i.has.test(p))&&[i.want,...i.more].forEach(([p,r])=>c(h.find(d=>p.test(d.name_tr||"")),r))}),t<e){let i=e-t,p=h.filter(r=>!a.has(String(r.id))&&!s.has(r.id)&&r.status!=="oos").sort((r,d)=>Math.abs(r.price-i)-Math.abs(d.price-i))[0];c(p,`Kargo bedava i\xE7in \u20BA${Math.ceil(i).toLocaleString("tr-TR")} kald\u0131 \u{1F69A}`)}return h.filter(i=>parseFloat(i.rating)>=4.8).forEach(i=>c(i,"\xC7ok be\u011Fenilen \u2B50")),o.slice(0,4)}async function N(){let t=document.getElementById("cart-items-list");if(document.getElementById("cart-upsell")?.remove(),!t||!m().length)return;await st();let{total:e}=T(),a=ct(e,$().freeShipping||1e3);if(!a.length||document.getElementById("cart-upsell"))return;let n=document.createElement("div");n.id="cart-upsell",n.className="upsell",n.innerHTML='<div class="upsell-title">Yan\u0131na eklemek ister misin?</div><div class="upsell-row">'+a.map(({p:o,why:s})=>`
        <div class="upsell-card"><img src="${L(o.image||"images/bardak.png")}" alt="" loading="lazy"><b>${L(o.name_tr)}</b><small>${L(s)}</small>
        <button type="button" data-id="${L(o.id)}">+ \u20BA${b(o,1,I).toLocaleString("tr-TR")}</button></div>`).join("")+"</div>",n.addEventListener("click",o=>{let s=o.target.closest("button[data-id]");if(!s)return;let c=h.find(p=>String(p.id)===s.dataset.id);if(!c)return;let i=m().find(p=>String(p.id)===String(c.id));i?i.quantity++:m().push({id:String(c.id),name:c.name_tr,image:c.image||"images/bardak.png",price:b(c,1,I),quantity:1}),w(),window.updateCartDisplay&&window.updateCartDisplay()}),t.parentNode.insertBefore(n,t.nextSibling)}function E(){let t=document.getElementById("cart-items-list"),e=document.getElementById("cart-count");if(!t)return;let{minOrder:a,freeShipping:n}=$(),{subTotal:o,discountTotal:s,total:c}=T();setTimeout(N,0);let i=document.getElementById("cart-progress-sticky");if(i)if(c===0)i.innerHTML="";else if(c<a){let r=Math.min(c/a*100,100);i.innerHTML=`
                <div style="padding:14px 20px;background:linear-gradient(135deg,#fff1f2,#ffe4e6);border-bottom:1px solid #fecdd3;">
                    <div style="font-size:12px;color:#9f1239;font-weight:800;display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span>\u26A0\uFE0F Minimum sipari\u015F i\xE7in eksik</span>
                        <span>\u20BA${(a-c).toLocaleString("tr-TR")}</span>
                    </div>
                    <div style="width:100%;height:6px;background:#fecdd3;border-radius:10px;overflow:hidden;">
                        <div style="width:${r}%;height:100%;background:linear-gradient(90deg,#f43f5e,#e11d48);border-radius:10px;transition:width 0.5s;"></div>
                    </div>
                </div>`}else if(c<n){let r=Math.min(c/n*100,100);i.innerHTML=`
                <div style="padding:14px 20px;background:linear-gradient(135deg,#fefce8,#fef9c3);border-bottom:1px solid #fde047;">
                    <div style="font-size:12px;color:#854d0e;font-weight:800;display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span>\u{1F680} \xDCcretsiz kargo i\xE7in eksik</span>
                        <span>\u20BA${(n-c).toLocaleString("tr-TR")}</span>
                    </div>
                    <div style="width:100%;height:6px;background:rgba(0,0,0,0.1);border-radius:10px;overflow:hidden;">
                        <div style="width:${r}%;height:100%;background:linear-gradient(90deg,#f59e0b,#d97706);border-radius:10px;transition:width 0.5s;"></div>
                    </div>
                </div>`}else i.innerHTML=`
                <div style="padding:14px 20px;background:linear-gradient(135deg,#f0fdf4,#dcfce7);border-bottom:1px solid #bbf7d0;text-align:center;">
                    <span style="font-size:14px;color:#166534;font-weight:900;">\u{1F389} KARGO B\u0130ZDEN! \xDCcretsiz teslimat kazand\u0131n\u0131z.</span>
                </div>`;if(t.innerHTML="",m().length===0){t.innerHTML=`
            <div style="text-align:center;padding:80px 20px;color:#cbd5e1;">
                <div style="font-size:60px;margin-bottom:16px;">\u{1F6D2}</div>
                <p style="font-weight:800;font-size:15px;color:#94a3b8;">Sepetiniz bo\u015F</p>
                <p style="font-size:13px;color:#cbd5e1;margin-top:6px;">\xDCr\xFCnleri ke\u015Ffetmek i\xE7in al\u0131\u015Fveri\u015Fe ba\u015Flay\u0131n</p>
            </div>`,e&&(e.style.display="none"),D(0,0,0);return}m().forEach(r=>{let d=document.createElement("div");if(d.dataset.cartItemId=r.id,r.isPackage){d.className="cart-item-card";let u=r.packageItems.reduce((g,y)=>g+parseFloat(y.price)*y.quantity,0)*(1-(r.discount||0)/100)*r.quantity;d.innerHTML=`
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:14px;">
                    <div style="display:flex;gap:12px;flex:1;">
                        <img src="${r.image||"images/bardak.png"}" style="width:64px;height:64px;object-fit:contain;border-radius:12px;background:#f8fafc;padding:6px;border:1px solid #e2e8f0;flex-shrink:0;" loading="lazy">
                        <div>
                            <div style="font-weight:900;font-size:14px;color:#1e293b;line-height:1.3;">${r.name}</div>
                            <div style="font-size:11px;color:#64748b;margin-top:3px;">${r.packageItems?r.packageItems.length+" \xFCr\xFCn":""} \xB7 %${r.discount||0} indirim</div>
                            <div class="qty-ctrl" style="margin-top:10px;display:inline-flex;align-items:center;gap:8px;background:#f8fafc;border-radius:10px;padding:3px 8px;border:1px solid #e2e8f0;">
                                <button class="qty-btn" onclick="updateItemQuantity('${r.id}',-1)">\u2212</button>
                                <span class="qty-value" style="font-weight:900;font-size:14px;min-width:24px;text-align:center;color:#1e293b;">${r.quantity}</span>
                                <button class="qty-btn" onclick="updateItemQuantity('${r.id}',1)">+</button>
                            </div>
                        </div>
                    </div>
                    <div style="text-align:right;flex-shrink:0;">
                        <div style="font-size:17px;font-weight:900;color:var(--primary);">\u20BA${u.toLocaleString("tr-TR",{minimumFractionDigits:2})}</div>
                        <button onclick="removeFromCart('${r.id}')" class="trash-btn">\u{1F5D1}</button>
                    </div>
                </div>`}else if(r.isConcept){let u=(parseFloat(r.price)||0)*(r.quantity||1);d.style.cssText=`
                background: linear-gradient(145deg, #fffdf5, #fef9e7);
                border-radius: 20px;
                margin-bottom: 14px;
                border: 2px solid transparent;
                background-clip: padding-box;
                position: relative;
                overflow: visible;
                box-shadow: 0 8px 32px rgba(212,175,55,0.2);
            `,d.style.background="linear-gradient(145deg, #fffdf5, #fef9e7)",d.style.outline="2px solid #d4af37",d.style.outlineOffset="0px",d.style.borderRadius="20px",d.style.marginBottom="14px",d.style.position="relative",d.style.overflow="visible",d.style.boxShadow="0 8px 32px rgba(212,175,55,0.25), inset 0 1px 0 rgba(255,255,255,0.8)";let g=r.logo&&r.logo.startsWith("data:application/pdf"),y=r.logo?`<div style="margin-top:10px;">
                    <div style="font-size:10px;font-weight:800;color:#b8860b;margin-bottom:4px;text-transform:uppercase;"><i class="fas fa-check-circle" style="color:#22c55e;"></i> Y\xFCklenen Dosya:</div>
                    ${g?`<div style="display:flex;align-items:center;gap:6px;background:rgba(239,68,68,0.1);border-radius:8px;padding:6px 10px;border:1px solid rgba(239,68,68,0.3);">
                               <i class="fas fa-file-pdf" style="color:#ef4444;font-size:18px;"></i>
                               <span style="font-size:11px;color:#d4af37;word-break:break-all;">${r.logoName||"logo.pdf"}</span>
                           </div>`:`<img src="${r.logo}" style="max-width:80px;max-height:50px;object-fit:contain;border-radius:8px;border:1px solid rgba(212,175,55,0.3);">`}
                   </div>`:'<div style="margin-top:8px;font-size:10px;color:#d4af37;font-style:italic;"><i class="fas fa-upload"></i> Logo hen\xFCz y\xFCklenmedi</div>';d.innerHTML=`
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
                            <img src="${r.image||"images/bardak.png"}" style="width:100%;height:100%;object-fit:contain;padding:6px;" loading="lazy">
                        </div>

                        <!-- Bilgiler -->
                        <div style="flex:1;min-width:0;">
                            <div style="font-weight:900;font-size:15px;color:#1a1a1a;margin-bottom:4px;line-height:1.3;">${r.name}</div>

                            ${r.note?`
                            <div style="
                                font-size:11px;color:#7c5f00;background:#fffbeb;
                                padding:6px 10px;border-radius:8px;margin-bottom:8px;
                                border-left:3px solid #d4af37;font-style:italic;
                            ">"${r.note}"</div>`:""}

                            ${y}

                            <!-- Adet kontrol\xFC -->
                            <div style="
                                display:inline-flex;align-items:center;gap:8px;
                                background:#fffbeb;border-radius:10px;padding:4px 10px;
                                border:1px solid rgba(212,175,55,0.4);margin-top:10px;
                            ">
                                <button class="qty-btn" onclick="updateItemQuantity('${r.id}',-1)" style="background:rgba(212,175,55,0.2);">\u2212</button>
                                <span style="font-weight:900;font-size:15px;min-width:24px;text-align:center;color:#b8860b;">${r.quantity}</span>
                                <button class="qty-btn" onclick="updateItemQuantity('${r.id}',1)" style="background:rgba(212,175,55,0.2);">+</button>
                            </div>
                        </div>

                        <!-- Fiyat + Sil -->
                        <div style="text-align:right;flex-shrink:0;">
                            <div style="
                                font-size:20px;font-weight:900;
                                background:linear-gradient(135deg,#b8860b,#d4af37);
                                -webkit-background-clip:text;-webkit-text-fill-color:transparent;
                                background-clip:text;
                            ">\u20BA${u.toLocaleString("tr-TR",{minimumFractionDigits:2})}</div>
                            <div style="font-size:10px;color:#b8860b;margin-top:2px;">adet ba\u015F\u0131na</div>
                            <button onclick="removeFromCart('${r.id}')" style="
                                background:none;border:none;cursor:pointer;font-size:16px;
                                opacity:0.5;transition:opacity 0.2s;display:block;margin:8px 0 0 auto;
                            " onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.5'">\u{1F5D1}</button>
                        </div>
                    </div>
                </div>`}else{d.className="cart-item-card";let u=parseFloat(r.price)*r.quantity;d.innerHTML=`
                <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                    <div style="display:flex;align-items:center;gap:12px;flex:1;">
                        <img src="${r.image||"images/bardak.png"}" style="width:64px;height:64px;object-fit:contain;border-radius:14px;background:#f8fafc;border:1px solid #e2e8f0;padding:6px;flex-shrink:0;" loading="lazy">
                        <div style="flex:1;min-width:0;">
                            <div style="font-weight:800;font-size:14px;color:#1e293b;line-height:1.3;margin-bottom:8px;">${r.name}</div>
                            <div class="qty-ctrl" style="display:inline-flex;align-items:center;gap:8px;background:#f8fafc;border-radius:10px;padding:3px 8px;border:1px solid #e2e8f0;">
                                <button class="qty-btn" onclick="updateItemQuantity('${r.id}',-1)">\u2212</button>
                                <span class="qty-value" style="font-weight:900;font-size:14px;min-width:24px;text-align:center;color:#1e293b;">${r.quantity}</span>
                                <button class="qty-btn" onclick="updateItemQuantity('${r.id}',1)">+</button>
                            </div>
                        </div>
                    </div>
                    <div style="text-align:right;flex-shrink:0;">
                        <div style="font-size:17px;font-weight:900;color:var(--primary);">\u20BA${u.toLocaleString("tr-TR",{minimumFractionDigits:2})}</div>
                        <button onclick="removeFromCart('${r.id}')" class="trash-btn">\u{1F5D1}</button>
                    </div>
                </div>`}t.appendChild(d)}),D(o,s,c);let p=m().reduce((r,d)=>r+d.quantity,0);e&&(e.textContent=p,e.style.display=p>0?"flex":"none")}function D(t,e,a){let n=document.getElementById("cart-total-price-area");if(!n)return;let o=M(a),s=a+o,c=Math.round((s-s/1.2)*100)/100;n.innerHTML=`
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
            <span>\u20BA${a.toLocaleString("tr-TR",{minimumFractionDigits:2})}</span>
        </div>
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:${o>0?"#dc2626":"#16a34a"};font-size:13px;font-weight:700;">
            <span>${o>0?"\u{1F69A} Kargo":"\u{1F389} Kargo (\xDCcretsiz)"}</span>
            <span>${o>0?"\u20BA"+o.toLocaleString("tr-TR"):"\xDCcretsiz"}</span>
        </div>
            <div style="display:flex;justify-content:space-between;color:var(--primary);font-weight:900;font-size:18px;margin-top:10px;padding-top:10px;border-top:2px solid #f1f5f9;">
                <span>\xD6DENECEK TOPLAM</span>
                <span style="font-weight:900;font-size:22px;color:var(--primary);">\u20BA${s.toLocaleString("tr-TR",{minimumFractionDigits:2})}</span>
            </div>
            ${a>0?`<div id="checkout-options">
                <button type="button" onclick="whatsappCheckout()">
                    <i class="fab fa-whatsapp" aria-hidden="true"></i>
                    <span>WhatsApp</span>
                </button>
                <button type="button" onclick="payWithPayTR()">
                    <i class="fas fa-credit-card" aria-hidden="true"></i>
                    <span>Kredi Kart\u0131</span>
                </button>
            </div>`:""}
`}function q(t){if(!t)return;let e=document.getElementById("open-cart-modal");if(!e)return;let a=t.cloneNode(!0),n=t.getBoundingClientRect(),o=e.getBoundingClientRect();Object.assign(a.style,{position:"fixed",left:n.left+"px",top:n.top+"px",width:"80px",height:"80px",zIndex:"100000",pointerEvents:"none",transition:"all 0.75s cubic-bezier(0.19, 1, 0.22, 1)",borderRadius:"12px",objectFit:"contain"}),document.body.appendChild(a),requestAnimationFrame(()=>{a.style.transform=`translate(${o.left-n.left}px, ${o.top-n.top}px) scale(0.1)`,a.style.opacity="0.4"}),setTimeout(()=>{a.remove(),e.classList.add("shake"),setTimeout(()=>e.classList.remove("shake"),500)},750)}var l={products:[],packages:[],campaigns:[],lang:localStorage.getItem("lang")||"tr",category:"T\xFCm\xFC",page:1};window.onCardQuantities=window.onCardQuantities||{};function C(t,e,a){let n=l.products.find(u=>String(u.id)===String(t)),o=n?.name_tr||e||"\xDCr\xFCn",s=parseFloat(n?.price??a),c=n?.image||"images/bardak.png";if(isNaN(s))return;let i=null,p=document.getElementById("product-detail-modal");p&&p.style.display==="block"&&(i=document.getElementById("detail-img")),i||(i=document.querySelector(`.add-to-cart[onclick*="'${t}'"]`)?.closest(".product-card")?.querySelector("img")),i&&q(i);let r=m(),d=r.find(u=>String(u.id)===String(t));d?d.quantity++:r.push({id:String(t),name:o,image:c,price:s,quantity:1}),w(),E(),document.body.classList.add("cart-open")}function F(t){let e=l.packages.find(p=>String(p.id)===String(t));if(!e)return;let n=(e.items||"").split(",").map(p=>p.trim()).map(p=>{let r=l.products.find(u=>String(u.id)===p);if(!r)return null;let d=window.onCardQuantities[`${t}-${r.id}`]||1;return{id:r.id,name:r.name_tr,price:r.price,image:r.image,quantity:d}}).filter(Boolean),s=document.querySelector(`button[onclick*="addPackageToCart('${t}')"]`)?.closest(".package-card")?.querySelector("img");s&&q(s);let c=m(),i=c.findIndex(p=>String(p.id)===String(e.id));i>-1?e.name.toLowerCase().includes("s\xFCper")?(c[i].packageItems=n,c[i].quantity=1):c[i].quantity++:c.push({id:String(e.id),name:e.name,image:e.image||"images/bardak.png",discount:e.discount||0,quantity:1,isPackage:!0,packageItems:n}),w(),E(),document.body.classList.add("cart-open")}function _(){window.addToCartByMatch=t=>{let e=l.products.find(a=>a.name_tr.toLowerCase().includes(t.toLowerCase()));return e?(C(e.id,e.name_tr,e.price),{success:!0,name:e.name_tr,id:String(e.id)}):{success:!1}}}async function A(){try{let[t,e,a]=await Promise.all([fetch("/api/products"),fetch("/api/packages"),fetch("/api/campaigns")]),[n,o,s]=await Promise.all([t.json(),e.json(),a.json()]);Array.isArray(n)&&n.length&&(l.products=n),Array.isArray(o)&&(l.packages=o),Array.isArray(s)&&(l.campaigns=s),window.moderraCatalog={products:l.products,campaigns:l.campaigns}}catch(t){console.warn("Veri y\xFCkleme hatas\u0131:",t.message)}}function j({syncCartPrices:t,renderProducts:e,renderPackages:a}){let n=null,o=null;async function s(){if(!document.hidden)try{let p=await fetch("/api/settings?type=last-update&t="+Date.now());if(!p.ok)return;let r=await p.json();if(n===null){n=r.time;return}r.time!==n&&(n=r.time,await A(),t(),e(),a())}catch{}}function c(){o||(s(),o=setInterval(s,2e4))}function i(){o&&(clearInterval(o),o=null)}document.addEventListener("visibilitychange",()=>{document.hidden?i():c()}),c()}function H(t){R(),document.getElementById("lang-toggle")?.addEventListener("click",e=>{e.preventDefault(),l.lang=l.lang==="tr"?"en":"tr",localStorage.setItem("lang",l.lang),R(),t?.()})}function R(){let t=document.getElementById("lang-toggle");t&&(t.textContent=l.lang==="tr"?"EN":"TR"),document.querySelectorAll("[data-tr]").forEach(e=>{let a=e.getAttribute(`data-${l.lang}`);a&&(e.textContent=a)}),document.querySelectorAll("[data-tr-placeholder]").forEach(e=>{let a=l.lang==="tr"?e.getAttribute("data-tr-placeholder"):e.getAttribute("data-en-placeholder");a&&(e.placeholder=a)})}function S(){return l.lang==="en"}function O(){let t=location.pathname.split("/").pop()||"index.html";document.querySelectorAll(".nav-links a").forEach(e=>{e.classList.toggle("active",e.getAttribute("href")===t)})}function Q(t){return"\u20BA"+Number(t).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})}function dt(t){let e=`${t.name||""} ${t.id||""} ${t.description||""}`.toLowerCase();return/düğün|dugun|wedding|gelin|damat/.test(e)}function z(){let t=document.getElementById("packages-container");if(!t)return;let e=S(),a=l.packages.filter(n=>n.published).sort((n,o)=>(n.order||0)-(o.order||0));t.innerHTML="",a.forEach(n=>{let o=(n.items||"").split(",").map(r=>r.trim()).filter(Boolean),s=0;o.forEach(r=>{let d=l.products.find(u=>String(u.id)===r);d&&(s+=parseFloat(d.price))});let c=s*(1-(n.discount||0)/100),i=o.length===3?"package-items-grid items-3":"package-items-grid",p=document.createElement("div");p.className=dt(n)?"package-card package-card--wedding":"package-card",p.innerHTML=`
                <div class="package-card-badge">%${n.discount||0} \u0130ND\u0130R\u0130M</div>
                <div class="package-card-head">
                    <img src="${n.image||"images/bardak.png"}" alt="">
                    <div>
                        <h3>${n.name}</h3>
                        ${n.description?`<p>${n.description}</p>`:""}
                    </div>
                </div>
                <div class="${i}">
                    ${o.map(r=>{let d=l.products.find(k=>String(k.id)===r);if(!d)return"";let u=`${n.id}-${d.id}`,g=window.onCardQuantities[u]||1,y=e&&d.name_en||d.name_tr;return`
                            <div class="package-item">
                                <img src="${d.image||"images/bardak.png"}" alt="">
                                <span class="package-item-name">${y}</span>
                                <div class="package-item-qty">
                                    <button type="button" class="qty-btn" onclick="adjustPkgQty('${n.id}','${d.id}',-1)" aria-label="Azalt">\u2212</button>
                                    <span class="qty-value" id="qty-${u}">${g}</span>
                                    <button type="button" class="qty-btn" onclick="adjustPkgQty('${n.id}','${d.id}',1)" aria-label="Art\u0131r">+</button>
                                </div>
                            </div>`}).join("")}
                </div>
                <div class="package-footer">
                    <div class="package-price-block">
                        <div class="package-price" id="pkg-price-${n.id}">${Q(c)}</div>
                        <div class="package-price-note">Set avantaj\u0131yla tasarruf edin!</div>
                    </div>
                    <button type="button" class="btn-primary package-add-btn" onclick="addPackageToCart('${n.id}')">
                        <i class="fas fa-cart-plus"></i> ${e?"Buy Set":"Paketi Sepete Ekle"}
                    </button>
                </div>`,t.appendChild(p)})}function K(t,e,a){let n=`${t}-${e}`;window.onCardQuantities[n]=Math.max(1,(window.onCardQuantities[n]||1)+a);let o=document.getElementById(`qty-${n}`);o&&(o.textContent=window.onCardQuantities[n]);let s=l.packages.find(p=>String(p.id)===String(t));if(!s)return;let c=0;(s.items||"").split(",").map(p=>p.trim()).forEach(p=>{let r=l.products.find(d=>String(d.id)===p);r&&(c+=parseFloat(r.price)*(window.onCardQuantities[`${t}-${r.id}`]||1))});let i=document.getElementById(`pkg-price-${t}`);i&&(i.textContent=Q(c*(1-(s.discount||0)/100)))}function lt(t){let e="";for(let n=0;n<Math.floor(t);n++)e+='<i class="fas fa-star"></i>';t%1>=.5&&(e+='<i class="fas fa-star-half-alt"></i>');let a=5-Math.ceil(t);for(let n=0;n<a;n++)e+='<i class="far fa-star"></i>';return e}function U(){document.querySelector(".detail-close")?.addEventListener("click",()=>{document.getElementById("product-detail-modal").style.display="none"})}function J(t){let e=l.products.find(n=>String(n.id)===String(t));if(!e)return;let a=S();document.getElementById("detail-img").src=e.image||"images/bardak.png",document.getElementById("detail-title").textContent=a&&e.name_en||e.name_tr,document.getElementById("detail-price").textContent="\u20BA"+parseFloat(e.price).toLocaleString("tr-TR",{minimumFractionDigits:2}),document.getElementById("detail-rating").innerHTML=lt(parseFloat(e.rating)||5),document.getElementById("detail-desc").textContent=a?e.description_en||e.description_tr||"":e.description_tr||"",document.getElementById("detail-add-btn").onclick=()=>{C(e.id,e.name_tr,e.price),document.getElementById("product-detail-modal").style.display="none"},document.getElementById("product-detail-modal").style.display="block"}function W(){let t=document.getElementById("profile-modal");document.getElementById("open-profile-modal")?.addEventListener("click",()=>{t.style.display="block"}),document.querySelector(".profile-close")?.addEventListener("click",()=>{t.style.display="none"}),document.getElementById("profile-form")?.addEventListener("submit",a=>{a.preventDefault(),localStorage.setItem("moderra_user_data",JSON.stringify({name:document.getElementById("user-name").value,phone:document.getElementById("user-phone").value,address:document.getElementById("user-address").value})),t.style.display="none"});let e=JSON.parse(localStorage.getItem("moderra_user_data")||"{}");e.name&&(document.getElementById("user-name").value=e.name),e.phone&&(document.getElementById("user-phone").value=e.phone),e.address&&(document.getElementById("user-address").value=e.address),window.addEventListener("click",a=>{a.target===t&&(t.style.display="none");let n=document.getElementById("product-detail-modal");a.target===n&&(n.style.display="none")})}var Y={active:"Standart",hot:"F\u0131rsat",discount:"\u0130ndirimli",oos:"Stok D\u0131\u015F\u0131"};function x(){let t=document.getElementById("products-container");if(!t)return;let e=S(),a=l.category==="T\xFCm\xFC"?l.products:l.products.filter(s=>(Y[s.status]||"Standart")===l.category),n=Math.max(1,Math.ceil(a.length/6));l.page>n&&(l.page=1);let o=a.slice((l.page-1)*6,l.page*6);if(pt(),t.innerHTML="",!o.length){t.innerHTML=`<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text-muted);">
                <i class="fas fa-box-open fa-3x" style="opacity:.3;margin-bottom:15px;display:block;"></i>
                Bu kategoride \xFCr\xFCn bulunamad\u0131.
            </div>`,G(n);return}o.forEach(s=>{let c=e&&s.name_en||s.name_tr,i=s.status==="oos",p=l.campaigns.find(u=>String(u.id)===String(s.campaign_id)),r="";s.status==="hot"&&!p&&(r='<div class="hot-badge"><i class="fas fa-fire"></i> FIRSAT</div>'),i&&(r='<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-15deg);background:rgba(0,0,0,0.8);color:white;padding:10px 20px;font-weight:900;z-index:30;border-radius:10px;border:2px solid #ef4444;font-size:14px;">T\xDCKEND\u0130</div>');let d=document.createElement("div");d.className="product-card"+(i?" oos-card":""),d.style.position="relative",d.innerHTML=`
                <img src="${s.image||"images/bardak.png"}" alt="${c}" class="product-img" loading="lazy"
                     width="400" height="280"
                     style="${i?"filter:grayscale(1) opacity(.5);":"cursor:pointer;"}"
                     onclick="${i?"":`openProductDetail('${s.id}')`}">
                ${r}
                <div class="product-info">
                    <h3 class="product-title" style="${i?"":"cursor:pointer;"}"
                        onclick="${i?"":`openProductDetail('${s.id}')`}">${c}</h3>
                    <div class="product-price">
                        ${(()=>{let u=b(s,1,l.campaigns),g=parseFloat(s.price),y=Math.max(parseFloat(s.old_price)||0,u<g?g:0);return(y>u?`<span style="text-decoration:line-through;font-size:14px;color:#94a3b8;margin-right:5px;">\u20BA${y.toLocaleString("tr-TR")}</span>`:"")+"\u20BA"+u.toLocaleString("tr-TR",{minimumFractionDigits:2})})()}
                    </div>
                    <div class="product-actions" style="${i?"pointer-events:none;opacity:.5;":""}">
                        <button class="add-to-cart" ${i?"disabled":""}
                                onclick="addToCart('${s.id}','${s.name_tr.replace(/'/g,"\\'")}',${s.price})">
                            <i class="fas fa-shopping-cart"></i>
                            ${i?"Stok Yok":e?"Add to Cart":"Sepete Ekle"}
                        </button>
                        <button class="inspect-btn" onclick="openProductDetail('${s.id}')">
                            <i class="fas fa-expand-alt"></i>
                        </button>
                    </div>
                </div>`,t.appendChild(d)}),G(n)}function pt(){let t=document.getElementById("product-category-nav");if(!t)return;let e=["T\xFCm\xFC",...new Set(l.products.map(a=>Y[a.status]||"Standart"))];t.innerHTML=e.map(a=>`
            <button onclick="filterCategory('${a}')" style="
                padding:9px 22px;border-radius:50px;cursor:pointer;font-weight:700;font-size:14px;transition:.2s;
                border:2px solid ${a===l.category?"var(--primary)":"var(--border)"};
                background:${a===l.category?"var(--primary)":"transparent"};
                color:${a===l.category?"white":"var(--text)"};">${a}
            </button>`).join("")}function V(t){l.category=t,l.page=1,x()}function G(t){let e=document.getElementById("product-pagination");if(e){if(t<=1){e.innerHTML="";return}e.innerHTML=Array.from({length:t},(a,n)=>n+1).map(a=>`
            <button onclick="_page=${a};renderProducts()" style="
                width:42px;height:42px;border-radius:50%;cursor:pointer;font-weight:800;font-size:15px;transition:.2s;
                border:2px solid ${a===l.page?"var(--primary)":"var(--border)"};
                background:${a===l.page?"var(--primary)":"transparent"};
                color:${a===l.page?"white":"var(--text)"};">${a}
            </button>`).join("")}}var f=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),X=t=>{try{return new Date(t+"T12:00:00").toLocaleDateString("tr-TR",{month:"long",year:"numeric"})}catch{return""}};function ut(t,e){let a=e,n=document.createElement("div");n.className="ref-lightbox";let o=()=>{let i=t[a];n.innerHTML=`<button class="ref-x" aria-label="Kapat">\xD7</button>
            ${t.length>1?'<button class="ref-nav ref-prev" aria-label="\xD6nceki">\u2039</button><button class="ref-nav ref-next" aria-label="Sonraki">\u203A</button>':""}
            <figure><img src="${f(i.image)}" alt="${f(i.name)}"><figcaption><b>${f(i.name)}</b>${i.note?` \u2014 ${f(i.note)}`:""}${i.date?` \xB7 ${f(X(i.date))}`:""}</figcaption></figure>`},s=()=>{n.remove(),document.removeEventListener("keydown",c)},c=i=>{i.key==="Escape"&&s(),i.key==="ArrowRight"&&(a=(a+1)%t.length,o()),i.key==="ArrowLeft"&&(a=(a-1+t.length)%t.length,o())};n.addEventListener("click",i=>{i.target.closest(".ref-prev")?(a=(a-1+t.length)%t.length,o()):i.target.closest(".ref-next")?(a=(a+1)%t.length,o()):(i.target===n||i.target.closest(".ref-x"))&&s()}),document.addEventListener("keydown",c),o(),document.body.appendChild(n)}async function Z(t={}){let{before:e="footer",id:a="referanslar",title:n="Bizi Tercih Edenler",subtitle:o="Birlikte \xE7al\u0131\u015Ft\u0131\u011F\u0131m\u0131z markalar ve hayata ge\xE7irdi\u011Fimiz \xF6zel tasar\u0131mlar"}=t;try{let s=await fetch("/api/references"),c=s.ok?await s.json():[];if(c=(Array.isArray(c)?c:[]).filter(d=>d.image&&d.active!==!1),document.getElementById(a))return;if(!c.length){t.collection&&await gt(t.collection);return}let i=document.createElement("section");i.className="container ref-section",i.id=a,i.innerHTML=`<div class="ref-head"><span class="ref-eyebrow">\u2726 ${c.length} SE\xC7ME \xC7ALI\u015EMA \u2726</span><h2 class="section-title">${f(n)}</h2><p>${f(o)}</p></div>
            <div class="ref-masonry">${c.map((d,u)=>`
                <figure class="ref-tile" data-i="${u}" tabindex="0"><img src="${f(d.image)}" alt="${f(d.name)}" loading="lazy" decoding="async">
                <figcaption><b>${f(d.name)}</b>${d.note?`<span>${f(d.note)}</span>`:""}${d.date?`<small>${f(X(d.date))}</small>`:""}</figcaption></figure>`).join("")}</div>`;let p=d=>{let u=d.target.closest(".ref-tile");u&&(d.type==="click"||d.key==="Enter")&&ut(c,+u.dataset.i)};i.addEventListener("click",p),i.addEventListener("keydown",p);let r=document.querySelector(e);(r?r.parentNode:document.body).insertBefore(i,r||null)}catch{}}async function gt({before:t}){let e=await fetch("/api/concepts"),a=e.ok?await e.json():[],n=(Array.isArray(a)?a:[]).filter(c=>c.published!==!1&&c.base_image);if(!n.length||document.getElementById("konsept-koleksiyon"))return;let o=document.createElement("section");o.className="container col-hero",o.id="konsept-koleksiyon",o.innerHTML=`<div class="col-copy"><span class="ref-eyebrow">\u2726 KONSEPT KOLEKS\u0130YONU \u2726</span>
        <h1>Her \xF6zel an\u0131n bir <em>barda\u011F\u0131</em> var</h1>
        <p>D\xFC\u011F\xFCnden do\u011Fum g\xFCn\xFCne, y\u0131lba\u015F\u0131ndan kurumsal etkinliklere \u2014 logonuz ve tasar\u0131m\u0131n\u0131zla ki\u015Fiye \xF6zel bask\u0131l\u0131 karton bardaklar.</p>
        <ul class="col-perks"><li><i class="fas fa-palette"></i> Size \xF6zel bask\u0131</li><li><i class="fas fa-shield-heart"></i> G\u0131daya uygun karton</li><li><i class="fas fa-eye"></i> \xDCretim \xF6ncesi kontrol</li><li><i class="fab fa-whatsapp"></i> WhatsApp tasar\u0131m deste\u011Fi</li></ul></div>
        <div class="col-tiles">${n.slice(0,4).map((c,i)=>`
            <a class="col-tile t${i}" href="#cat-${f(c.id)}" style="--c:${f(c.theme_color||"#6366f1")}">
                <img src="${f(c.base_image)}" alt="${f(c.name)}" loading="${i<2?"eager":"lazy"}" decoding="async">
                <span><b>${f(c.name)}</b><small>${c.price?"\u20BA"+f(c.price)+"'den ba\u015Flayan":"\xD6zel fiyat"}</small></span></a>`).join("")}</div>`;let s=document.querySelector(t);(s?s.parentNode:document.body).insertBefore(o,s||null),o.querySelectorAll(".col-tile").forEach(c=>c.addEventListener("click",i=>{let p=document.getElementById(c.getAttribute("href").slice(1))||document.querySelector(`[data-concept-id="${c.getAttribute("href").slice(5)}"]`);p&&(i.preventDefault(),p.scrollIntoView({behavior:"smooth",block:"start"}))}))}function tt(){let t=document.getElementById("search-bar"),e=document.getElementById("search-input"),a=document.getElementById("search-count");function n(){t.classList.remove("active"),e.value="",a&&(a.textContent=""),x()}document.getElementById("open-search")?.addEventListener("click",()=>{t.classList.add("active"),e.value="",a&&(a.textContent=""),setTimeout(()=>e.focus(),50)}),document.getElementById("close-search")?.addEventListener("click",n),document.addEventListener("keydown",o=>{o.key==="Escape"&&t.classList.contains("active")&&n()}),e?.addEventListener("input",()=>{let o=e.value.toLowerCase().trim(),s=document.querySelectorAll(".product-card"),c=0;s.forEach(i=>{let p=i.querySelector(".product-title")?.textContent.toLowerCase()||"",r=!o||p.includes(o);i.style.display=r?"":"none",r&&c++}),a&&(a.textContent=o?`${c} sonu\xE7`:"")})}var v=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),mt=t=>{try{return new Date(t+"T12:00:00").toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"})}catch{return""}};function et(){let t=document.querySelector(".slider"),e=t&&t.querySelector(".slides");if(!t||!e)return;let a=0,n=0,o=null;function s(u){e.innerHTML=u.map((g,y)=>`
            <div class="slide story-slide">
                <div class="story-bg" style="background-image:url('${v(g.image)}')"></div>
                <img src="${v(g.image)}" alt="${v(g.title)}" ${y===0?'fetchpriority="high"':'loading="lazy"'} decoding="async">
                ${g.date?`<span class="story-date"><i class="far fa-calendar"></i> ${mt(g.date)}</span>`:""}
                ${g.title||g.text||g.link?`<div class="story-caption">
                    ${g.title?`<h2>${v(g.title)}</h2>`:""}${g.text?`<p>${v(g.text)}</p>`:""}
                    ${g.link&&/^(https?:\/\/|\/|#|[a-z0-9-]+(\.html)?$)/i.test(g.link)?`<a href="${v(g.link)}" class="btn">${v(g.btn||"\u0130ncele")}</a>`:""}
                </div>`:""}
            </div>`).join("")}function c(){let u=t.querySelector(".slider-nav");u||(u=document.createElement("div"),u.className="slider-nav",t.appendChild(u)),u.innerHTML=Array.from({length:n},()=>'<div class="slider-dot"><i></i></div>').join(""),u.querySelectorAll(".slider-dot").forEach((g,y)=>g.addEventListener("click",()=>i(y)))}function i(u){a=(u+n)%n,e.style.transform=`translateX(-${a*100}%)`,t.querySelectorAll(".slider-dot").forEach((g,y)=>{g.classList.toggle("done",y<a),g.classList.toggle("active",y===a);let k=g.querySelector("i");k&&(k.style.animation="none",k.offsetWidth,k.style.animation=y===a?"storyfill 6s linear forwards":"none")}),clearTimeout(o),n>1&&(o=setTimeout(()=>i(a+1),6e3))}let p=null;t.addEventListener("touchstart",u=>{p=u.touches[0].clientX},{passive:!0}),t.addEventListener("touchend",u=>{if(p===null)return;let g=u.changedTouches[0].clientX-p;Math.abs(g)>40&&i(a+(g<0?1:-1)),p=null});let r=()=>{n=e.children.length,n&&(c(),i(0))},d=new Date().toISOString().slice(0,10);fetch("/api/slides").then(u=>u.ok?u.json():[]).then(u=>{u=(Array.isArray(u)?u:[]).filter(g=>g.image&&g.active!==!1&&(!g.end||g.end>=d)&&(!g.start||g.start<=d)),u.length?(s(u),n=u.length,c(),i(0)):r()}).catch(r)}function at(){let t=!1,e=m().map(a=>{if(a.isConcept||a.isPackage)return a;let n=l.products.find(o=>String(o.id)===String(a.id));if(n){let o=b(n,a.quantity||1,l.campaigns);if(!isNaN(o)&&o!==parseFloat(a.price))return t=!0,{...a,price:o}}return a});e=e.map(a=>{if(!a.isPackage||!Array.isArray(a.packageItems))return a;let n=!1,o=a.packageItems.map(s=>{let c=l.products.find(i=>String(i.id)===String(s.id));if(c){let i=parseFloat(c.price);if(!isNaN(i)&&i!==parseFloat(s.price))return n=!0,{...s,price:i}}return s});return n?(t=!0,{...a,packageItems:o}):a}),t&&(B(e),E())}function nt(){let t=document.getElementById("theme-toggle");t&&(localStorage.getItem("theme")==="dark"&&(document.documentElement.setAttribute("data-theme","dark"),t.classList.replace("fa-moon","fa-sun")),t.addEventListener("click",()=>{let e=document.documentElement.getAttribute("data-theme")==="dark";document.documentElement.toggleAttribute("data-theme",!e),e?(document.documentElement.removeAttribute("data-theme"),localStorage.setItem("theme","light"),t.classList.replace("fa-sun","fa-moon")):(document.documentElement.setAttribute("data-theme","dark"),localStorage.setItem("theme","dark"),t.classList.replace("fa-moon","fa-sun"))}))}document.addEventListener("DOMContentLoaded",async()=>{nt(),H(()=>{x(),z()}),et(),Z(),O(),W(),tt(),U(),_(),await A(),x(),z(),j({syncCartPrices:at,renderProducts:x,renderPackages:z})});Object.assign(window,{addToCart:C,addPackageToCart:F,openProductDetail:J,filterCategory:V,adjustPkgQty:K,renderProducts:x});Object.defineProperty(window,"_page",{get:()=>l.page,set:t=>{l.page=t}});})();
