(()=>{function nt(t,e,i=Date.now()){if(!t?.campaign_id||!Array.isArray(e))return null;let n=e.find(s=>String(s.id)===String(t.campaign_id));if(!n)return null;let r=Number(n.percent)||0;return r<=0||r>90||n.start&&i<new Date(n.start+"T00:00:00").getTime()||n.end&&i>new Date(n.end+"T23:59:59").getTime()?null:n}function y(t,e,i,n){let r=Number(t.price)||0,s=nt(t,i,n);s&&(r*=1-Number(s.percent)/100);let d=Number(t.bulk_threshold)||0,o=Number(t.bulk_rate)||0;return d>0&&o>0&&o<=90&&e>=d&&(r*=1-o/100),Math.round(r*100)/100}typeof window<"u"&&(window.moderraCart||(window.moderraCart=JSON.parse(localStorage.getItem("cart")||"[]").map(t=>({...t,price:isNaN(parseFloat(t.price))||parseFloat(t.price)<=0?15:parseFloat(t.price)}))));function m(){return typeof window<"u"?window.moderraCart:(global.moderraCart||(global.moderraCart=JSON.parse(localStorage.getItem("cart")||"[]").map(t=>({...t,price:isNaN(parseFloat(t.price))||parseFloat(t.price)<=0?15:parseFloat(t.price)}))),global.moderraCart)}function A(t){typeof window<"u"?window.moderraCart=t:global.moderraCart=t,k()}function k(){let t=m();typeof window<"u"&&localStorage.setItem("cart",JSON.stringify(t))}function S(){try{let t=localStorage.getItem("moderra_settings")||localStorage.getItem("settings");if(t)return JSON.parse(t)}catch{}return{minOrder:500,freeShipping:1e3}}function at(){let t=typeof window<"u"&&window.moderraCatalog;!t||!Array.isArray(t.products)||m().forEach(e=>{if(e.isConcept||e.isPackage)return;let i=t.products.find(n=>String(n.id)===String(e.id));i&&(e.price=y(i,e.quantity||1,t.campaigns||[]))})}function T(){at();let t=0,e=0;m().forEach(n=>{let r=parseFloat(n.price)||0;if(n.isPackage&&Array.isArray(n.packageItems)){let s=n.packageItems.reduce((d,o)=>d+(parseFloat(o.price)||0)*(o.quantity||1),0);t+=s*(n.quantity||1),e+=s*(n.quantity||1)*((parseFloat(n.discount)||0)/100)}else t+=r*(n.quantity||1)});let i=Math.max(0,t-e);return{subTotal:t,discountTotal:e,total:i}}function M(t){let{freeShipping:e}=S();return t<e?150:0}var L=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),rt=[{has:/bardak|cup/i,want:[/karıştırıcı|kaşık|stirrer|spoon/i,"\xC7ay/kahve kar\u0131\u015Ft\u0131rmak i\xE7in laz\u0131m olur \u{1F944}"],more:[[/kapak|lid/i,"S\u0131cak servis i\xE7in kapak \u015Fart \u2615"],[/tutucu|sleeve|kılıf/i,"Elin yanmas\u0131n diye tutucu \u{1F44C}"],[/peçete|napkin/i,"Pe\xE7ete ile servis tamam \u{1F9FB}"]]},{has:/tabak|plate/i,want:[/çatal|bıçak|fork|knife|kaşık/i,"Taba\u011F\u0131n yan\u0131na \xE7atal-b\u0131\xE7ak \u{1F37D}\uFE0F"],more:[[/peçete|napkin/i,"Pe\xE7ete de laz\u0131m olur \u{1F9FB}"]]},{has:/kutu|box|ambalaj/i,want:[/poşet|bag|etiket|sticker/i,"Paketi tamamlayan po\u015Fet/etiket \u{1F381}"],more:[]}],b=null,I=[];async function ot(){if(b)return;let t=window.moderraCatalog;if(t&&Array.isArray(t.products)){b=t.products,I=t.campaigns||[];return}try{let[e,i]=await Promise.all([fetch("/api/products"),fetch("/api/campaigns")]);b=e.ok?await e.json():[],I=i.ok?await i.json():[]}catch{b=[]}}function st(t,e){let i=new Set(m().map(o=>String(o.id))),n=m().map(o=>String(o.name||"")),r=[],s=new Set,d=(o,u)=>{o&&!i.has(String(o.id))&&!s.has(o.id)&&o.status!=="oos"&&(s.add(o.id),r.push({p:o,why:u}))};if(rt.forEach(o=>{n.some(u=>o.has.test(u))&&[o.want,...o.more].forEach(([u,a])=>d(b.find(l=>u.test(l.name_tr||"")),a))}),t<e){let o=e-t,u=b.filter(a=>!i.has(String(a.id))&&!s.has(a.id)&&a.status!=="oos").sort((a,l)=>Math.abs(a.price-o)-Math.abs(l.price-o))[0];d(u,`Kargo bedava i\xE7in \u20BA${Math.ceil(o).toLocaleString("tr-TR")} kald\u0131 \u{1F69A}`)}return b.filter(o=>parseFloat(o.rating)>=4.8).forEach(o=>d(o,"\xC7ok be\u011Fenilen \u2B50")),r.slice(0,4)}async function F(){let t=document.getElementById("cart-items-list");if(document.getElementById("cart-upsell")?.remove(),!t||!m().length)return;await ot();let{total:e}=T(),i=st(e,S().freeShipping||1e3);if(!i.length||document.getElementById("cart-upsell"))return;let n=document.createElement("div");n.id="cart-upsell",n.className="upsell",n.innerHTML='<div class="upsell-title">Yan\u0131na eklemek ister misin?</div><div class="upsell-row">'+i.map(({p:r,why:s})=>`
        <div class="upsell-card"><img src="${L(r.image||"images/bardak.png")}" alt="" loading="lazy"><b>${L(r.name_tr)}</b><small>${L(s)}</small>
        <button type="button" data-id="${L(r.id)}">+ \u20BA${y(r,1,I).toLocaleString("tr-TR")}</button></div>`).join("")+"</div>",n.addEventListener("click",r=>{let s=r.target.closest("button[data-id]");if(!s)return;let d=b.find(u=>String(u.id)===s.dataset.id);if(!d)return;let o=m().find(u=>String(u.id)===String(d.id));o?o.quantity++:m().push({id:String(d.id),name:d.name_tr,image:d.image||"images/bardak.png",price:y(d,1,I),quantity:1}),k(),window.updateCartDisplay&&window.updateCartDisplay()}),t.parentNode.insertBefore(n,t.nextSibling)}function $(){let t=document.getElementById("cart-items-list"),e=document.getElementById("cart-count");if(!t)return;let{minOrder:i,freeShipping:n}=S(),{subTotal:r,discountTotal:s,total:d}=T();setTimeout(F,0);let o=document.getElementById("cart-progress-sticky");if(o)if(d===0)o.innerHTML="";else if(d<i){let a=Math.min(d/i*100,100);o.innerHTML=`
                <div style="padding:14px 20px;background:linear-gradient(135deg,#fff1f2,#ffe4e6);border-bottom:1px solid #fecdd3;">
                    <div style="font-size:12px;color:#9f1239;font-weight:800;display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span>\u26A0\uFE0F Minimum sipari\u015F i\xE7in eksik</span>
                        <span>\u20BA${(i-d).toLocaleString("tr-TR")}</span>
                    </div>
                    <div style="width:100%;height:6px;background:#fecdd3;border-radius:10px;overflow:hidden;">
                        <div style="width:${a}%;height:100%;background:linear-gradient(90deg,#f43f5e,#e11d48);border-radius:10px;transition:width 0.5s;"></div>
                    </div>
                </div>`}else if(d<n){let a=Math.min(d/n*100,100);o.innerHTML=`
                <div style="padding:14px 20px;background:linear-gradient(135deg,#fefce8,#fef9c3);border-bottom:1px solid #fde047;">
                    <div style="font-size:12px;color:#854d0e;font-weight:800;display:flex;justify-content:space-between;margin-bottom:8px;">
                        <span>\u{1F680} \xDCcretsiz kargo i\xE7in eksik</span>
                        <span>\u20BA${(n-d).toLocaleString("tr-TR")}</span>
                    </div>
                    <div style="width:100%;height:6px;background:rgba(0,0,0,0.1);border-radius:10px;overflow:hidden;">
                        <div style="width:${a}%;height:100%;background:linear-gradient(90deg,#f59e0b,#d97706);border-radius:10px;transition:width 0.5s;"></div>
                    </div>
                </div>`}else o.innerHTML=`
                <div style="padding:14px 20px;background:linear-gradient(135deg,#f0fdf4,#dcfce7);border-bottom:1px solid #bbf7d0;text-align:center;">
                    <span style="font-size:14px;color:#166534;font-weight:900;">\u{1F389} KARGO B\u0130ZDEN! \xDCcretsiz teslimat kazand\u0131n\u0131z.</span>
                </div>`;if(t.innerHTML="",m().length===0){t.innerHTML=`
            <div style="text-align:center;padding:80px 20px;color:#cbd5e1;">
                <div style="font-size:60px;margin-bottom:16px;">\u{1F6D2}</div>
                <p style="font-weight:800;font-size:15px;color:#94a3b8;">Sepetiniz bo\u015F</p>
                <p style="font-size:13px;color:#cbd5e1;margin-top:6px;">\xDCr\xFCnleri ke\u015Ffetmek i\xE7in al\u0131\u015Fveri\u015Fe ba\u015Flay\u0131n</p>
            </div>`,e&&(e.style.display="none"),D(0,0,0);return}m().forEach(a=>{let l=document.createElement("div");if(l.dataset.cartItemId=a.id,a.isPackage){l.className="cart-item-card";let p=a.packageItems.reduce((g,f)=>g+parseFloat(f.price)*f.quantity,0)*(1-(a.discount||0)/100)*a.quantity;l.innerHTML=`
                <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:14px;">
                    <div style="display:flex;gap:12px;flex:1;">
                        <img src="${a.image||"images/bardak.png"}" style="width:64px;height:64px;object-fit:contain;border-radius:12px;background:#f8fafc;padding:6px;border:1px solid #e2e8f0;flex-shrink:0;" loading="lazy">
                        <div>
                            <div style="font-weight:900;font-size:14px;color:#1e293b;line-height:1.3;">${a.name}</div>
                            <div style="font-size:11px;color:#64748b;margin-top:3px;">${a.packageItems?a.packageItems.length+" \xFCr\xFCn":""} \xB7 %${a.discount||0} indirim</div>
                            <div class="qty-ctrl" style="margin-top:10px;display:inline-flex;align-items:center;gap:8px;background:#f8fafc;border-radius:10px;padding:3px 8px;border:1px solid #e2e8f0;">
                                <button class="qty-btn" onclick="updateItemQuantity('${a.id}',-1)">\u2212</button>
                                <span class="qty-value" style="font-weight:900;font-size:14px;min-width:24px;text-align:center;color:#1e293b;">${a.quantity}</span>
                                <button class="qty-btn" onclick="updateItemQuantity('${a.id}',1)">+</button>
                            </div>
                        </div>
                    </div>
                    <div style="text-align:right;flex-shrink:0;">
                        <div style="font-size:17px;font-weight:900;color:var(--primary);">\u20BA${p.toLocaleString("tr-TR",{minimumFractionDigits:2})}</div>
                        <button onclick="removeFromCart('${a.id}')" class="trash-btn">\u{1F5D1}</button>
                    </div>
                </div>`}else if(a.isConcept){let p=(parseFloat(a.price)||0)*(a.quantity||1);l.style.cssText=`
                background: linear-gradient(145deg, #fffdf5, #fef9e7);
                border-radius: 20px;
                margin-bottom: 14px;
                border: 2px solid transparent;
                background-clip: padding-box;
                position: relative;
                overflow: visible;
                box-shadow: 0 8px 32px rgba(212,175,55,0.2);
            `,l.style.background="linear-gradient(145deg, #fffdf5, #fef9e7)",l.style.outline="2px solid #d4af37",l.style.outlineOffset="0px",l.style.borderRadius="20px",l.style.marginBottom="14px",l.style.position="relative",l.style.overflow="visible",l.style.boxShadow="0 8px 32px rgba(212,175,55,0.25), inset 0 1px 0 rgba(255,255,255,0.8)";let g=a.logo&&a.logo.startsWith("data:application/pdf"),f=a.logo?`<div style="margin-top:10px;">
                    <div style="font-size:10px;font-weight:800;color:#b8860b;margin-bottom:4px;text-transform:uppercase;"><i class="fas fa-check-circle" style="color:#22c55e;"></i> Y\xFCklenen Dosya:</div>
                    ${g?`<div style="display:flex;align-items:center;gap:6px;background:rgba(239,68,68,0.1);border-radius:8px;padding:6px 10px;border:1px solid rgba(239,68,68,0.3);">
                               <i class="fas fa-file-pdf" style="color:#ef4444;font-size:18px;"></i>
                               <span style="font-size:11px;color:#d4af37;word-break:break-all;">${a.logoName||"logo.pdf"}</span>
                           </div>`:`<img src="${a.logo}" style="max-width:80px;max-height:50px;object-fit:contain;border-radius:8px;border:1px solid rgba(212,175,55,0.3);">`}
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
                            <img src="${a.image||"images/bardak.png"}" style="width:100%;height:100%;object-fit:contain;padding:6px;" loading="lazy">
                        </div>

                        <!-- Bilgiler -->
                        <div style="flex:1;min-width:0;">
                            <div style="font-weight:900;font-size:15px;color:#1a1a1a;margin-bottom:4px;line-height:1.3;">${a.name}</div>

                            ${a.note?`
                            <div style="
                                font-size:11px;color:#7c5f00;background:#fffbeb;
                                padding:6px 10px;border-radius:8px;margin-bottom:8px;
                                border-left:3px solid #d4af37;font-style:italic;
                            ">"${a.note}"</div>`:""}

                            ${f}

                            <!-- Adet kontrol\xFC -->
                            <div style="
                                display:inline-flex;align-items:center;gap:8px;
                                background:#fffbeb;border-radius:10px;padding:4px 10px;
                                border:1px solid rgba(212,175,55,0.4);margin-top:10px;
                            ">
                                <button class="qty-btn" onclick="updateItemQuantity('${a.id}',-1)" style="background:rgba(212,175,55,0.2);">\u2212</button>
                                <span style="font-weight:900;font-size:15px;min-width:24px;text-align:center;color:#b8860b;">${a.quantity}</span>
                                <button class="qty-btn" onclick="updateItemQuantity('${a.id}',1)" style="background:rgba(212,175,55,0.2);">+</button>
                            </div>
                        </div>

                        <!-- Fiyat + Sil -->
                        <div style="text-align:right;flex-shrink:0;">
                            <div style="
                                font-size:20px;font-weight:900;
                                background:linear-gradient(135deg,#b8860b,#d4af37);
                                -webkit-background-clip:text;-webkit-text-fill-color:transparent;
                                background-clip:text;
                            ">\u20BA${p.toLocaleString("tr-TR",{minimumFractionDigits:2})}</div>
                            <div style="font-size:10px;color:#b8860b;margin-top:2px;">adet ba\u015F\u0131na</div>
                            <button onclick="removeFromCart('${a.id}')" style="
                                background:none;border:none;cursor:pointer;font-size:16px;
                                opacity:0.5;transition:opacity 0.2s;display:block;margin:8px 0 0 auto;
                            " onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.5'">\u{1F5D1}</button>
                        </div>
                    </div>
                </div>`}else{l.className="cart-item-card";let p=parseFloat(a.price)*a.quantity;l.innerHTML=`
                <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                    <div style="display:flex;align-items:center;gap:12px;flex:1;">
                        <img src="${a.image||"images/bardak.png"}" style="width:64px;height:64px;object-fit:contain;border-radius:14px;background:#f8fafc;border:1px solid #e2e8f0;padding:6px;flex-shrink:0;" loading="lazy">
                        <div style="flex:1;min-width:0;">
                            <div style="font-weight:800;font-size:14px;color:#1e293b;line-height:1.3;margin-bottom:8px;">${a.name}</div>
                            <div class="qty-ctrl" style="display:inline-flex;align-items:center;gap:8px;background:#f8fafc;border-radius:10px;padding:3px 8px;border:1px solid #e2e8f0;">
                                <button class="qty-btn" onclick="updateItemQuantity('${a.id}',-1)">\u2212</button>
                                <span class="qty-value" style="font-weight:900;font-size:14px;min-width:24px;text-align:center;color:#1e293b;">${a.quantity}</span>
                                <button class="qty-btn" onclick="updateItemQuantity('${a.id}',1)">+</button>
                            </div>
                        </div>
                    </div>
                    <div style="text-align:right;flex-shrink:0;">
                        <div style="font-size:17px;font-weight:900;color:var(--primary);">\u20BA${p.toLocaleString("tr-TR",{minimumFractionDigits:2})}</div>
                        <button onclick="removeFromCart('${a.id}')" class="trash-btn">\u{1F5D1}</button>
                    </div>
                </div>`}t.appendChild(l)}),D(r,s,d);let u=m().reduce((a,l)=>a+l.quantity,0);e&&(e.textContent=u,e.style.display=u>0?"flex":"none")}function D(t,e,i){let n=document.getElementById("cart-total-price-area");if(!n)return;let r=M(i),s=i+r,d=Math.round((s-s/1.2)*100)/100;n.innerHTML=`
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
            <span>\u20BA${i.toLocaleString("tr-TR",{minimumFractionDigits:2})}</span>
        </div>
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:${r>0?"#dc2626":"#16a34a"};font-size:13px;font-weight:700;">
            <span>${r>0?"\u{1F69A} Kargo":"\u{1F389} Kargo (\xDCcretsiz)"}</span>
            <span>${r>0?"\u20BA"+r.toLocaleString("tr-TR"):"\xDCcretsiz"}</span>
        </div>
            <div style="display:flex;justify-content:space-between;color:var(--primary);font-weight:900;font-size:18px;margin-top:10px;padding-top:10px;border-top:2px solid #f1f5f9;">
                <span>\xD6DENECEK TOPLAM</span>
                <span style="font-weight:900;font-size:22px;color:var(--primary);">\u20BA${s.toLocaleString("tr-TR",{minimumFractionDigits:2})}</span>
            </div>
            ${i>0?`<div id="checkout-options">
                <button type="button" onclick="whatsappCheckout()">
                    <i class="fab fa-whatsapp" aria-hidden="true"></i>
                    <span>WhatsApp</span>
                </button>
                <button type="button" onclick="payWithPayTR()">
                    <i class="fas fa-credit-card" aria-hidden="true"></i>
                    <span>Kredi Kart\u0131</span>
                </button>
            </div>`:""}
`}function P(t){if(!t)return;let e=document.getElementById("open-cart-modal");if(!e)return;let i=t.cloneNode(!0),n=t.getBoundingClientRect(),r=e.getBoundingClientRect();Object.assign(i.style,{position:"fixed",left:n.left+"px",top:n.top+"px",width:"80px",height:"80px",zIndex:"100000",pointerEvents:"none",transition:"all 0.75s cubic-bezier(0.19, 1, 0.22, 1)",borderRadius:"12px",objectFit:"contain"}),document.body.appendChild(i),requestAnimationFrame(()=>{i.style.transform=`translate(${r.left-n.left}px, ${r.top-n.top}px) scale(0.1)`,i.style.opacity="0.4"}),setTimeout(()=>{i.remove(),e.classList.add("shake"),setTimeout(()=>e.classList.remove("shake"),500)},750)}var c={products:[],packages:[],campaigns:[],lang:localStorage.getItem("lang")||"tr",category:"T\xFCm\xFC",page:1};window.onCardQuantities=window.onCardQuantities||{};function E(t,e,i){let n=c.products.find(p=>String(p.id)===String(t)),r=n?.name_tr||e||"\xDCr\xFCn",s=parseFloat(n?.price??i),d=n?.image||"images/bardak.png";if(isNaN(s))return;let o=null,u=document.getElementById("product-detail-modal");u&&u.style.display==="block"&&(o=document.getElementById("detail-img")),o||(o=document.querySelector(`.add-to-cart[onclick*="'${t}'"]`)?.closest(".product-card")?.querySelector("img")),o&&P(o);let a=m(),l=a.find(p=>String(p.id)===String(t));l?l.quantity++:a.push({id:String(t),name:r,image:d,price:s,quantity:1}),k(),$(),document.body.classList.add("cart-open")}function N(t){let e=c.packages.find(u=>String(u.id)===String(t));if(!e)return;let n=(e.items||"").split(",").map(u=>u.trim()).map(u=>{let a=c.products.find(p=>String(p.id)===u);if(!a)return null;let l=window.onCardQuantities[`${t}-${a.id}`]||1;return{id:a.id,name:a.name_tr,price:a.price,image:a.image,quantity:l}}).filter(Boolean),s=document.querySelector(`button[onclick*="addPackageToCart('${t}')"]`)?.closest(".package-card")?.querySelector("img");s&&P(s);let d=m(),o=d.findIndex(u=>String(u.id)===String(e.id));o>-1?e.name.toLowerCase().includes("s\xFCper")?(d[o].packageItems=n,d[o].quantity=1):d[o].quantity++:d.push({id:String(e.id),name:e.name,image:e.image||"images/bardak.png",discount:e.discount||0,quantity:1,isPackage:!0,packageItems:n}),k(),$(),document.body.classList.add("cart-open")}function _(){window.addToCartByMatch=t=>{let e=c.products.find(i=>i.name_tr.toLowerCase().includes(t.toLowerCase()));return e?(E(e.id,e.name_tr,e.price),{success:!0,name:e.name_tr,id:String(e.id)}):{success:!1}}}async function z(){try{let[t,e,i]=await Promise.all([fetch("/api/products"),fetch("/api/packages"),fetch("/api/campaigns")]),[n,r,s]=await Promise.all([t.json(),e.json(),i.json()]);Array.isArray(n)&&n.length&&(c.products=n),Array.isArray(r)&&(c.packages=r),Array.isArray(s)&&(c.campaigns=s),window.moderraCatalog={products:c.products,campaigns:c.campaigns}}catch(t){console.warn("Veri y\xFCkleme hatas\u0131:",t.message)}}function j({syncCartPrices:t,renderProducts:e,renderPackages:i}){let n=null,r=null;async function s(){if(!document.hidden)try{let u=await fetch("/api/settings?type=last-update&t="+Date.now());if(!u.ok)return;let a=await u.json();if(n===null){n=a.time;return}a.time!==n&&(n=a.time,await z(),t(),e(),i())}catch{}}function d(){r||(s(),r=setInterval(s,2e4))}function o(){r&&(clearInterval(r),r=null)}document.addEventListener("visibilitychange",()=>{document.hidden?o():d()}),d()}function H(t){R(),document.getElementById("lang-toggle")?.addEventListener("click",e=>{e.preventDefault(),c.lang=c.lang==="tr"?"en":"tr",localStorage.setItem("lang",c.lang),R(),t?.()})}function R(){let t=document.getElementById("lang-toggle");t&&(t.textContent=c.lang==="tr"?"EN":"TR"),document.querySelectorAll("[data-tr]").forEach(e=>{let i=e.getAttribute(`data-${c.lang}`);i&&(e.textContent=i)}),document.querySelectorAll("[data-tr-placeholder]").forEach(e=>{let i=c.lang==="tr"?e.getAttribute("data-tr-placeholder"):e.getAttribute("data-en-placeholder");i&&(e.placeholder=i)})}function w(){return c.lang==="en"}function O(){let t=location.pathname.split("/").pop()||"index.html";document.querySelectorAll(".nav-links a").forEach(e=>{e.classList.toggle("active",e.getAttribute("href")===t)})}function Q(t){return"\u20BA"+Number(t).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})}function ct(t){let e=`${t.name||""} ${t.id||""} ${t.description||""}`.toLowerCase();return/düğün|dugun|wedding|gelin|damat/.test(e)}function q(){let t=document.getElementById("packages-container");if(!t)return;let e=w(),i=c.packages.filter(n=>n.published).sort((n,r)=>(n.order||0)-(r.order||0));t.innerHTML="",i.forEach(n=>{let r=(n.items||"").split(",").map(a=>a.trim()).filter(Boolean),s=0;r.forEach(a=>{let l=c.products.find(p=>String(p.id)===a);l&&(s+=parseFloat(l.price))});let d=s*(1-(n.discount||0)/100),o=r.length===3?"package-items-grid items-3":"package-items-grid",u=document.createElement("div");u.className=ct(n)?"package-card package-card--wedding":"package-card",u.innerHTML=`
                <div class="package-card-badge">%${n.discount||0} \u0130ND\u0130R\u0130M</div>
                <div class="package-card-head">
                    <img src="${n.image||"images/bardak.png"}" alt="">
                    <div>
                        <h3>${n.name}</h3>
                        ${n.description?`<p>${n.description}</p>`:""}
                    </div>
                </div>
                <div class="${o}">
                    ${r.map(a=>{let l=c.products.find(v=>String(v.id)===a);if(!l)return"";let p=`${n.id}-${l.id}`,g=window.onCardQuantities[p]||1,f=e&&l.name_en||l.name_tr;return`
                            <div class="package-item">
                                <img src="${l.image||"images/bardak.png"}" alt="">
                                <span class="package-item-name">${f}</span>
                                <div class="package-item-qty">
                                    <button type="button" class="qty-btn" onclick="adjustPkgQty('${n.id}','${l.id}',-1)" aria-label="Azalt">\u2212</button>
                                    <span class="qty-value" id="qty-${p}">${g}</span>
                                    <button type="button" class="qty-btn" onclick="adjustPkgQty('${n.id}','${l.id}',1)" aria-label="Art\u0131r">+</button>
                                </div>
                            </div>`}).join("")}
                </div>
                <div class="package-footer">
                    <div class="package-price-block">
                        <div class="package-price" id="pkg-price-${n.id}">${Q(d)}</div>
                        <div class="package-price-note">Set avantaj\u0131yla tasarruf edin!</div>
                    </div>
                    <button type="button" class="btn-primary package-add-btn" onclick="addPackageToCart('${n.id}')">
                        <i class="fas fa-cart-plus"></i> ${e?"Buy Set":"Paketi Sepete Ekle"}
                    </button>
                </div>`,t.appendChild(u)})}function K(t,e,i){let n=`${t}-${e}`;window.onCardQuantities[n]=Math.max(1,(window.onCardQuantities[n]||1)+i);let r=document.getElementById(`qty-${n}`);r&&(r.textContent=window.onCardQuantities[n]);let s=c.packages.find(u=>String(u.id)===String(t));if(!s)return;let d=0;(s.items||"").split(",").map(u=>u.trim()).forEach(u=>{let a=c.products.find(l=>String(l.id)===u);a&&(d+=parseFloat(a.price)*(window.onCardQuantities[`${t}-${a.id}`]||1))});let o=document.getElementById(`pkg-price-${t}`);o&&(o.textContent=Q(d*(1-(s.discount||0)/100)))}function dt(t){let e="";for(let n=0;n<Math.floor(t);n++)e+='<i class="fas fa-star"></i>';t%1>=.5&&(e+='<i class="fas fa-star-half-alt"></i>');let i=5-Math.ceil(t);for(let n=0;n<i;n++)e+='<i class="far fa-star"></i>';return e}function J(){document.querySelector(".detail-close")?.addEventListener("click",()=>{document.getElementById("product-detail-modal").style.display="none"})}function U(t){let e=c.products.find(n=>String(n.id)===String(t));if(!e)return;let i=w();document.getElementById("detail-img").src=e.image||"images/bardak.png",document.getElementById("detail-title").textContent=i&&e.name_en||e.name_tr,document.getElementById("detail-price").textContent="\u20BA"+parseFloat(e.price).toLocaleString("tr-TR",{minimumFractionDigits:2}),document.getElementById("detail-rating").innerHTML=dt(parseFloat(e.rating)||5),document.getElementById("detail-desc").textContent=i?e.description_en||e.description_tr||"":e.description_tr||"",document.getElementById("detail-add-btn").onclick=()=>{E(e.id,e.name_tr,e.price),document.getElementById("product-detail-modal").style.display="none"},document.getElementById("product-detail-modal").style.display="block"}function W(){let t=document.getElementById("profile-modal");document.getElementById("open-profile-modal")?.addEventListener("click",()=>{t.style.display="block"}),document.querySelector(".profile-close")?.addEventListener("click",()=>{t.style.display="none"}),document.getElementById("profile-form")?.addEventListener("submit",i=>{i.preventDefault(),localStorage.setItem("moderra_user_data",JSON.stringify({name:document.getElementById("user-name").value,phone:document.getElementById("user-phone").value,address:document.getElementById("user-address").value})),t.style.display="none"});let e=JSON.parse(localStorage.getItem("moderra_user_data")||"{}");e.name&&(document.getElementById("user-name").value=e.name),e.phone&&(document.getElementById("user-phone").value=e.phone),e.address&&(document.getElementById("user-address").value=e.address),window.addEventListener("click",i=>{i.target===t&&(t.style.display="none");let n=document.getElementById("product-detail-modal");i.target===n&&(n.style.display="none")})}var V={active:"Standart",hot:"F\u0131rsat",discount:"\u0130ndirimli",oos:"Stok D\u0131\u015F\u0131"};function h(){let t=document.getElementById("products-container");if(!t)return;let e=w(),i=c.category==="T\xFCm\xFC"?c.products:c.products.filter(s=>(V[s.status]||"Standart")===c.category),n=Math.max(1,Math.ceil(i.length/6));c.page>n&&(c.page=1);let r=i.slice((c.page-1)*6,c.page*6);if(lt(),t.innerHTML="",!r.length){t.innerHTML=`<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text-muted);">
                <i class="fas fa-box-open fa-3x" style="opacity:.3;margin-bottom:15px;display:block;"></i>
                Bu kategoride \xFCr\xFCn bulunamad\u0131.
            </div>`,G(n);return}r.forEach(s=>{let d=e&&s.name_en||s.name_tr,o=s.status==="oos",u=c.campaigns.find(p=>String(p.id)===String(s.campaign_id)),a="";s.status==="hot"&&!u&&(a='<div class="hot-badge"><i class="fas fa-fire"></i> FIRSAT</div>'),o&&(a='<div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) rotate(-15deg);background:rgba(0,0,0,0.8);color:white;padding:10px 20px;font-weight:900;z-index:30;border-radius:10px;border:2px solid #ef4444;font-size:14px;">T\xDCKEND\u0130</div>');let l=document.createElement("div");l.className="product-card"+(o?" oos-card":""),l.style.position="relative",l.innerHTML=`
                <img src="${s.image||"images/bardak.png"}" alt="${d}" class="product-img" loading="lazy"
                     width="400" height="280"
                     style="${o?"filter:grayscale(1) opacity(.5);":"cursor:pointer;"}"
                     onclick="${o?"":`openProductDetail('${s.id}')`}">
                ${a}
                <div class="product-info">
                    <h3 class="product-title" style="${o?"":"cursor:pointer;"}"
                        onclick="${o?"":`openProductDetail('${s.id}')`}">${d}</h3>
                    <div class="product-price">
                        ${(()=>{let p=y(s,1,c.campaigns),g=parseFloat(s.price),f=Math.max(parseFloat(s.old_price)||0,p<g?g:0);return(f>p?`<span style="text-decoration:line-through;font-size:14px;color:#94a3b8;margin-right:5px;">\u20BA${f.toLocaleString("tr-TR")}</span>`:"")+"\u20BA"+p.toLocaleString("tr-TR",{minimumFractionDigits:2})})()}
                    </div>
                    <div class="product-actions" style="${o?"pointer-events:none;opacity:.5;":""}">
                        <button class="add-to-cart" ${o?"disabled":""}
                                onclick="addToCart('${s.id}','${s.name_tr.replace(/'/g,"\\'")}',${s.price})">
                            <i class="fas fa-shopping-cart"></i>
                            ${o?"Stok Yok":e?"Add to Cart":"Sepete Ekle"}
                        </button>
                        <button class="inspect-btn" onclick="openProductDetail('${s.id}')">
                            <i class="fas fa-expand-alt"></i>
                        </button>
                    </div>
                </div>`,t.appendChild(l)}),G(n)}function lt(){let t=document.getElementById("product-category-nav");if(!t)return;let e=["T\xFCm\xFC",...new Set(c.products.map(i=>V[i.status]||"Standart"))];t.innerHTML=e.map(i=>`
            <button onclick="filterCategory('${i}')" style="
                padding:9px 22px;border-radius:50px;cursor:pointer;font-weight:700;font-size:14px;transition:.2s;
                border:2px solid ${i===c.category?"var(--primary)":"var(--border)"};
                background:${i===c.category?"var(--primary)":"transparent"};
                color:${i===c.category?"white":"var(--text)"};">${i}
            </button>`).join("")}function X(t){c.category=t,c.page=1,h()}function G(t){let e=document.getElementById("product-pagination");if(e){if(t<=1){e.innerHTML="";return}e.innerHTML=Array.from({length:t},(i,n)=>n+1).map(i=>`
            <button onclick="_page=${i};renderProducts()" style="
                width:42px;height:42px;border-radius:50%;cursor:pointer;font-weight:800;font-size:15px;transition:.2s;
                border:2px solid ${i===c.page?"var(--primary)":"var(--border)"};
                background:${i===c.page?"var(--primary)":"transparent"};
                color:${i===c.page?"white":"var(--text)"};">${i}
            </button>`).join("")}}var C=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]);async function Y(){try{let t=await fetch("/api/references"),e=t.ok?await t.json():[];if(e=(Array.isArray(e)?e:[]).filter(r=>r.image&&r.active!==!1),!e.length)return;let i=document.createElement("section");i.className="container",i.id="referanslar",i.style.marginTop="70px",i.innerHTML=`<h2 class="section-title" style="margin-bottom:8px;">Bizi Tercih Edenler</h2>
            <p style="text-align:center;color:#64748b;margin-bottom:26px;">Birlikte \xE7al\u0131\u015Ft\u0131\u011F\u0131m\u0131z markalar ve ger\xE7ekle\u015Ftirdi\u011Fimiz i\u015Fler</p>
            <div class="ref-grid">${e.map(r=>`
                <figure class="ref-card"><img src="${C(r.image)}" alt="${C(r.name)}" loading="lazy" decoding="async">
                <figcaption><b>${C(r.name)}</b>${r.note?`<span>${C(r.note)}</span>`:""}${r.date?`<small>${C(new Date(r.date+"T12:00:00").toLocaleDateString("tr-TR",{month:"long",year:"numeric"}))}</small>`:""}</figcaption></figure>`).join("")}</div>`;let n=document.querySelector("footer");(n?n.parentNode:document.body).insertBefore(i,n||null)}catch{}}function Z(){let t=document.getElementById("search-bar"),e=document.getElementById("search-input"),i=document.getElementById("search-count");function n(){t.classList.remove("active"),e.value="",i&&(i.textContent=""),h()}document.getElementById("open-search")?.addEventListener("click",()=>{t.classList.add("active"),e.value="",i&&(i.textContent=""),setTimeout(()=>e.focus(),50)}),document.getElementById("close-search")?.addEventListener("click",n),document.addEventListener("keydown",r=>{r.key==="Escape"&&t.classList.contains("active")&&n()}),e?.addEventListener("input",()=>{let r=e.value.toLowerCase().trim(),s=document.querySelectorAll(".product-card"),d=0;s.forEach(o=>{let u=o.querySelector(".product-title")?.textContent.toLowerCase()||"",a=!r||u.includes(r);o.style.display=a?"":"none",a&&d++}),i&&(i.textContent=r?`${d} sonu\xE7`:"")})}var x=t=>String(t??"").replace(/[&<>"']/g,e=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[e]),pt=t=>{try{return new Date(t+"T12:00:00").toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"})}catch{return""}};function tt(){let t=document.querySelector(".slider"),e=t&&t.querySelector(".slides");if(!t||!e)return;let i=0,n=0,r=null;function s(p){e.innerHTML=p.map((g,f)=>`
            <div class="slide story-slide">
                <div class="story-bg" style="background-image:url('${x(g.image)}')"></div>
                <img src="${x(g.image)}" alt="${x(g.title)}" ${f===0?'fetchpriority="high"':'loading="lazy"'} decoding="async">
                ${g.date?`<span class="story-date"><i class="far fa-calendar"></i> ${pt(g.date)}</span>`:""}
                ${g.title||g.text||g.link?`<div class="story-caption">
                    ${g.title?`<h2>${x(g.title)}</h2>`:""}${g.text?`<p>${x(g.text)}</p>`:""}
                    ${g.link&&/^(https?:\/\/|\/|#|[a-z0-9-]+(\.html)?$)/i.test(g.link)?`<a href="${x(g.link)}" class="btn">${x(g.btn||"\u0130ncele")}</a>`:""}
                </div>`:""}
            </div>`).join("")}function d(){let p=t.querySelector(".slider-nav");p||(p=document.createElement("div"),p.className="slider-nav",t.appendChild(p)),p.innerHTML=Array.from({length:n},()=>'<div class="slider-dot"><i></i></div>').join(""),p.querySelectorAll(".slider-dot").forEach((g,f)=>g.addEventListener("click",()=>o(f)))}function o(p){i=(p+n)%n,e.style.transform=`translateX(-${i*100}%)`,t.querySelectorAll(".slider-dot").forEach((g,f)=>{g.classList.toggle("done",f<i),g.classList.toggle("active",f===i);let v=g.querySelector("i");v&&(v.style.animation="none",v.offsetWidth,v.style.animation=f===i?"storyfill 6s linear forwards":"none")}),clearTimeout(r),n>1&&(r=setTimeout(()=>o(i+1),6e3))}let u=null;t.addEventListener("touchstart",p=>{u=p.touches[0].clientX},{passive:!0}),t.addEventListener("touchend",p=>{if(u===null)return;let g=p.changedTouches[0].clientX-u;Math.abs(g)>40&&o(i+(g<0?1:-1)),u=null});let a=()=>{n=e.children.length,n&&(d(),o(0))},l=new Date().toISOString().slice(0,10);fetch("/api/slides").then(p=>p.ok?p.json():[]).then(p=>{p=(Array.isArray(p)?p:[]).filter(g=>g.image&&g.active!==!1&&(!g.end||g.end>=l)&&(!g.start||g.start<=l)),p.length?(s(p),n=p.length,d(),o(0)):a()}).catch(a)}function et(){let t=!1,e=m().map(i=>{if(i.isConcept||i.isPackage)return i;let n=c.products.find(r=>String(r.id)===String(i.id));if(n){let r=y(n,i.quantity||1,c.campaigns);if(!isNaN(r)&&r!==parseFloat(i.price))return t=!0,{...i,price:r}}return i});e=e.map(i=>{if(!i.isPackage||!Array.isArray(i.packageItems))return i;let n=!1,r=i.packageItems.map(s=>{let d=c.products.find(o=>String(o.id)===String(s.id));if(d){let o=parseFloat(d.price);if(!isNaN(o)&&o!==parseFloat(s.price))return n=!0,{...s,price:o}}return s});return n?(t=!0,{...i,packageItems:r}):i}),t&&(A(e),$())}function it(){let t=document.getElementById("theme-toggle");t&&(localStorage.getItem("theme")==="dark"&&(document.documentElement.setAttribute("data-theme","dark"),t.classList.replace("fa-moon","fa-sun")),t.addEventListener("click",()=>{let e=document.documentElement.getAttribute("data-theme")==="dark";document.documentElement.toggleAttribute("data-theme",!e),e?(document.documentElement.removeAttribute("data-theme"),localStorage.setItem("theme","light"),t.classList.replace("fa-sun","fa-moon")):(document.documentElement.setAttribute("data-theme","dark"),localStorage.setItem("theme","dark"),t.classList.replace("fa-moon","fa-sun"))}))}document.addEventListener("DOMContentLoaded",async()=>{it(),H(()=>{h(),q()}),tt(),Y(),O(),W(),Z(),J(),_(),await z(),h(),q(),j({syncCartPrices:et,renderProducts:h,renderPackages:q})});Object.assign(window,{addToCart:E,addPackageToCart:N,openProductDetail:U,filterCategory:X,adjustPkgQty:K,renderProducts:h});Object.defineProperty(window,"_page",{get:()=>c.page,set:t=>{c.page=t}});})();
