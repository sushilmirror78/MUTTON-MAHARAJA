import { useEffect, useState } from 'react';
import Checkout from './Checkout.jsx';
import { API } from './config.js';
import { fallbackMenu } from './App.jsx';
import logo from './assets/mutton-maharaja-logo.png';

const readJson=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};

export default function CheckoutPage(){
  const [cart,setCart]=useState(()=>readJson('mm-cart',{}));
  const [menu,setMenu]=useState(()=>readJson('mm-menu-cache',null));

  useEffect(()=>{let active=true;fetch(`${API}/products`,{signal:AbortSignal.timeout(9000)}).then(res=>res.ok?res.json():Promise.reject()).then(data=>{if(active)setMenu(data)}).catch(()=>{if(active)setMenu(current=>current||fallbackMenu)});return()=>{active=false}},[]);
  useEffect(()=>{try{localStorage.setItem('mm-cart',JSON.stringify(cart))}catch{}},[cart]);
  useEffect(()=>{if(menu)try{localStorage.setItem('mm-menu-cache',JSON.stringify(menu))}catch{}},[menu]);

  const lines=(menu||[]).filter(product=>cart[product._id]>0).map(product=>({...product,qty:cart[product._id]}));
  const change=(id,delta)=>setCart(current=>{const next={...current},qty=Math.min(50,(next[id]||0)+delta);if(qty<=0)delete next[id];else next[id]=qty;return next});

  return <main className="checkout-page">
    <header className="checkout-page-header"><a href="/" aria-label="Mutton Maharaja home"><img src={logo} alt="Mutton Maharaja logo"/></a><a className="checkout-back" href="/#menu">← Continue shopping</a></header>
    <Checkout lines={lines} change={change} clear={()=>setCart({})}/>
    <footer className="checkout-page-footer">© {new Date().getFullYear()} Mutton Maharaja · Ranchi</footer>
  </main>;
}
