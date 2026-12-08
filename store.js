'use strict';
const $=(s,root=document)=>root.querySelector(s),$$=(s,root=document)=>[...root.querySelectorAll(s)];
let products=[],selectedProduct=null,selectedSize='',cart=[];
const money=value=>new Intl.NumberFormat('fr-MA',{maximumFractionDigits:0}).format(value)+' MAD';
const swatches={'settled-set-mocha-sand':'#754431','settled-set-olive-breeze':'#7f8262','settled-set-butter-yellow':'#d5c28f'};
function notify(text){const toast=$('#toast');toast.textContent=text;toast.hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.hidden=true,3000);}
function productName(p){return p.title.replace('Settled Set - ','Settled Set · ');}
function drawProducts(filter='all'){
 const visible=products.filter(p=>filter==='all'||(filter==='shirts'?p.id==='the-perfect-white-shirt':p.id!=='the-perfect-white-shirt'));
 $('#product-grid').innerHTML=visible.map(p=>`<article class="product-card"><button class="product-picture" data-product="${p.id}" aria-label="Découvrir ${productName(p)}"><img src="${p.images[0]}" alt="${productName(p)} — vue de la silhouette" loading="lazy"><img class="secondary" src="${p.images[1]}" alt="" loading="lazy" aria-hidden="true"><span class="product-index">${p.id.startsWith('settled')?'LES NUANCES':'LES ESSENTIELS'}</span><span class="card-arrow" aria-hidden="true">↗</span></button><div class="product-info"><div><h3>${productName(p)}</h3><p>${p.id==='the-perfect-white-shirt'?'Chemise · La ligne essentielle':'Ensemble · Une allure libre'}</p></div><span class="product-price">${money(p.price)}</span></div></article>`).join('');
 $('#product-grid').setAttribute('aria-busy','false');if($('#result-count'))$('#result-count').textContent=visible.length+' pièce'+(visible.length>1?'s':'');
}
function openProduct(id,keepOpen=false){
 const p=products.find(p=>p.id===id);if(!p)return;selectedProduct=p;selectedSize=p.variants.find(v=>v.available)?.label||'';
 $('#detail-title').textContent=productName(p);$('#detail-price').textContent=money(p.price);$('#detail-image').src=p.images[0];$('#detail-image').alt=productName(p)+' — vue principale';$('#official-product').href=p.source;
 $('#detail-thumbs').innerHTML=p.images.map((src,i)=>`<button data-image-index="${i}" aria-label="Photo ${i+1}" aria-pressed="${i===0}"><img src="${src}" alt=""></button>`).join('');
 $('#size-buttons').innerHTML=p.variants.map(v=>`<button data-size="${v.label}" aria-pressed="${v.label===selectedSize}" ${v.available?'':'disabled'}>${v.label}</button>`).join('');
 const colors=$('#color-options');colors.hidden=!p.id.startsWith('settled');colors.innerHTML=p.id.startsWith('settled')?products.filter(x=>x.id.startsWith('settled')).map(x=>`<button data-color="${x.id}" style="--swatch:${swatches[x.id]}" aria-pressed="${x.id===id}" aria-label="${x.title.replace('Settled Set - ','')}"></button>`).join(''):'';
 $('#add-to-cart').disabled=!p.available;$('#add-to-cart').innerHTML=p.available?'Ajouter à ma sélection <span aria-hidden="true">↗</span>':'Indisponible';
 if(!keepOpen)$('#product-dialog').showModal();
}
function drawCart(){
 const quantity=cart.reduce((n,row)=>n+row.quantity,0);$$('.cart-count').forEach(el=>el.textContent=quantity);
 $('#cart-items').innerHTML=cart.length?cart.map((row,index)=>{const p=products.find(p=>p.id===row.id);return `<div class="cart-row"><img src="${p.images[0]}" alt="${p.title}"><div><h3>${productName(p)}</h3><p>${row.size} · ${money(p.price)}</p><button class="remove-item" data-remove="${index}" aria-label="Retirer ${p.title}">Retirer</button></div><div class="quantity"><button data-quantity="${index}" data-change="-1" aria-label="Diminuer la quantité de ${p.title}">−</button><span>${row.quantity}</span><button data-quantity="${index}" data-change="1" aria-label="Augmenter la quantité de ${p.title}">+</button></div></div>`;}).join(''):'<p class="empty-cart">Votre prochaine pièce vous attend dans la collection.</p>';
 $('#cart-total').textContent=money(cart.reduce((sum,row)=>sum+products.find(p=>p.id===row.id).price*row.quantity,0));
}
function changeLook(index){
 const id=index===0?'the-flow-set':'the-perfect-white-shirt',p=products.find(p=>p.id===id);if(!p||!$('#hero-image'))return;
 $('#hero-image').src=p.images[0];$('#hero-image').alt=productName(p)+' de KELLA';$('#hero-product-title').textContent=productName(p);$('.shop-look').dataset.product=id;
 $$('[data-look]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.look)===index)));
}
document.addEventListener('click',event=>{
 const productButton=event.target.closest('[data-product]');if(productButton){openProduct(productButton.dataset.product);return;}
 const close=event.target.closest('[data-close-dialog]');if(close){close.closest('dialog').close();return;}
 const filter=event.target.closest('[data-filter]');if(filter){$$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===filter)));drawProducts(filter.dataset.filter);return;}
 const look=event.target.closest('[data-look]');if(look){changeLook(Number(look.dataset.look));return;}
 const thumb=event.target.closest('[data-image-index]');if(thumb&&selectedProduct){const i=Number(thumb.dataset.imageIndex);$('#detail-image').src=selectedProduct.images[i];$('#detail-image').alt=productName(selectedProduct)+' — photo '+(i+1);$$('[data-image-index]').forEach(b=>b.setAttribute('aria-pressed',String(b===thumb)));return;}
 const size=event.target.closest('[data-size]');if(size){selectedSize=size.dataset.size;$$('[data-size]').forEach(b=>b.setAttribute('aria-pressed',String(b===size)));return;}
 const color=event.target.closest('[data-color]');if(color){openProduct(color.dataset.color,true);return;}
 if(event.target.closest('#add-to-cart')&&selectedProduct){const existing=cart.find(row=>row.id===selectedProduct.id&&row.size===selectedSize);if(existing)existing.quantity++;else cart.push({id:selectedProduct.id,size:selectedSize,quantity:1});drawCart();$('#product-dialog').close();notify('Pièce ajoutée à votre sélection démo.');return;}
 if(event.target.closest('[data-open-cart]')){drawCart();$('#cart-dialog').showModal();return;}
 const remove=event.target.closest('[data-remove]');if(remove){cart.splice(Number(remove.dataset.remove),1);drawCart();return;}
 const quantity=event.target.closest('[data-quantity]');if(quantity){const i=Number(quantity.dataset.quantity);cart[i].quantity+=Number(quantity.dataset.change);if(cart[i].quantity<=0)cart.splice(i,1);drawCart();return;}
 const menu=event.target.closest('.menu-toggle');if(menu){const expanded=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!expanded));$('#mobile-menu').hidden=expanded;return;}
 if(event.target.closest('#mobile-menu a')){$('#mobile-menu').hidden=true;$('.menu-toggle').setAttribute('aria-expanded','false');}
});
$$('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&$('#mobile-menu')){$('#mobile-menu').hidden=true;$('.menu-toggle')?.setAttribute('aria-expanded','false');}});
fetch('assets/products.json').then(response=>{if(!response.ok)throw Error('Catalog unavailable');return response.json();}).then(data=>{products=data;drawProducts();drawCart();document.body.dataset.ready='true';}).catch(error=>{$('#product-grid').innerHTML='<p>La collection est momentanément indisponible. Rechargez la page pour réessayer.</p>';$('#product-grid').setAttribute('aria-busy','false');console.error(error);});
