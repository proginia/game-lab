// token.js
const tokenKey='ancestral-cloud-token-v1';
function forgetToken(){localStorage.removeItem(tokenKey);$('ghToken').value='';$('rememberToken').checked=false;$('cloudStatus').textContent='인증키 삭제 완료'}
try{let token=localStorage.getItem(tokenKey);if(token){$('ghToken').value=token;$('rememberToken').checked=true}}catch(e){}
$('rememberToken').onchange=()=>{try{if($('rememberToken').checked)localStorage.setItem(tokenKey,$('ghToken').value.trim());else localStorage.removeItem(tokenKey)}catch(e){}};
$('ghToken').onchange=()=>{if($('rememberToken').checked)try{localStorage.setItem(tokenKey,$('ghToken').value.trim())}catch(e){}};


