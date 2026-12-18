import { eggTypes } from './shop.js';
export function setupUI(state,actions){
 const holder=document.querySelector('#shopItems');
 holder.innerHTML=eggTypes.map(e=>`<div class="shop-row"><span>${e.name}</span><b>${e.price} coins</b><button data-price="${e.price}">BUY</button></div>`).join('');
 holder.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>actions.onBuy(Number(b.dataset.price))));
 document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>actions.onClose(b.dataset.close)));
 document.querySelector('#coins').textContent=state.coins;
}