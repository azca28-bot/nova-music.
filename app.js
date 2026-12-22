const audio = document.getElementById('audio');
const picker = document.getElementById('filePicker');
const $ = id => document.getElementById(id);
let tracks = [], current = -1, favorites = new Set(), playlists = [], activePlaylist = null;
let shuffle = false, repeat = false, audioCtx, analyser, sourceNode, animFrame;
const fmt = s => { if (!Number.isFinite(s)) return '0:00'; return `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`; };
const escapeHTML = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function openPicker(){ picker.click(); }
['importSide','heroImport','emptyImport'].forEach(id=>$(id).addEventListener('click',openPicker));
function parseName(file){const name=file.name.replace(/\.[^.]+$/,'');const parts=name.split(' - ');return {title:parts.length>1?parts.slice(1).join(' - '):name,artist:parts.length>1?parts[0]:'Artis tidak diketahui'};}
picker.addEventListener('change',e=>{
  const files=[...e.target.files].filter(f=>f.type.startsWith('audio/'));
  files.forEach(file=>{const info=parseName(file);tracks.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),title:info.title,artist:info.artist,file,url:URL.createObjectURL(file),lyrics:'Lirik belum ditambahkan.',cover:null});});
  picker.value=''; renderAll(); if(tracks.length && current===-1) loadTrack(0,false);
});
function card(t,i){return `<article class="track-card"><div class="cover">${t.cover?`<img src="${t.cover}" alt="">`:'✦'}<button class="card-play" data-play="${i}" aria-label="Putar">▶</button></div><h3 title="${escapeHTML(t.title)}">${escapeHTML(t.title)}</h3><p>${escapeHTML(t.artist)}</p><div class="card-bottom"><span class="muted">NOVA TRACK</span><span><button data-cover="${i}" title="Pilih cover">▧</button> <button data-fav="${i}" class="${favorites.has(t.id)?'liked':''}" title="Favorit">${favorites.has(t.id)?'♥':'♡'}</button></span></div></article>`;}

function chooseCover(i){const input=document.createElement('input');input.type='file';input.accept='image/*';input.onchange=()=>{const file=input.files?.[0];if(!file)return;const t=tracks[i];if(t.cover?.startsWith('blob:'))URL.revokeObjectURL(t.cover);t.cover=URL.createObjectURL(file);renderAll();if(i===current){$('playerCover').innerHTML=`<img src="${t.cover}">`;$('lyricsCover').innerHTML=`<img src="${t.cover}">`;}};input.click();}
function empty(msg){return `<div class="empty-state"><div class="empty-icon">♫</div><h3>${msg}</h3><p>Tambahkan audio dari laptop untuk mulai mendengarkan.</p><button class="outline-btn" data-import>＋ Pilih file musik</button></div>`;}
function bindCards(root){root.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>playIndex(+b.dataset.play));root.querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>toggleFavorite(+b.dataset.fav));root.querySelectorAll('[data-cover]').forEach(b=>b.onclick=()=>chooseCover(+b.dataset.cover));root.querySelectorAll('[data-import]').forEach(b=>b.onclick=openPicker);}
function renderAll(){
  $('recentGrid').innerHTML=tracks.length?tracks.slice(-8).reverse().map(t=>card(t,tracks.indexOf(t))).join(''):empty('Playlist-mu masih kosong');
  $('homeFavorites').innerHTML=[...favorites].map(id=>tracks.find(t=>t.id===id)).filter(Boolean).map(t=>`<div class="mini-row"><div class="tiny-cover">${t.cover?`<img src="${t.cover}">`:'♫'}</div><div><strong>${escapeHTML(t.title)}</strong><span>${escapeHTML(t.artist)}</span></div></div>`).join('')||'<p class="muted">Lagu favorit akan muncul di sini.</p>';
  $('favoriteResults').innerHTML=tracks.filter(t=>favorites.has(t.id)).map(t=>card(t,tracks.indexOf(t))).join('')||empty('Belum ada lagu favorit');
  const q=$('searchInput').value.toLowerCase(); const found=tracks.filter(t=>(t.title+' '+t.artist).toLowerCase().includes(q));
  $('searchResults').innerHTML=found.map(t=>card(t,tracks.indexOf(t))).join('')||(q?empty('Tidak ada hasil pencarian'):empty('Cari lagu dari koleksimu'));
  if(activePlaylist){const p=playlists.find(x=>x.id===activePlaylist);$('playlistTitle').textContent=p?.name||'Playlist';$('playlistResults').innerHTML=(p?.ids||[]).map(id=>tracks.findIndex(t=>t.id===id)).filter(i=>i>=0).map(i=>card(tracks[i],i)).join('')||empty('Playlist ini masih kosong');}
  $('playlistList').innerHTML=playlists.map(p=>`<button class="playlist-link" data-list="${p.id}">♫ ${escapeHTML(p.name)}</button>`).join('');
  $('playlistList').querySelectorAll('[data-list]').forEach(b=>b.onclick=()=>{activePlaylist=b.dataset.list;showView('playlist');renderAll();});
  document.querySelectorAll('.track-grid').forEach(bindCards);
}
function loadTrack(i,autoplay=true){if(!tracks.length)return;current=(i+tracks.length)%tracks.length;const t=tracks[current];audio.src=t.url;$('playerTitle').textContent=t.title;$('playerArtist').textContent=t.artist;$('playerCover').innerHTML=t.cover?`<img src="${t.cover}">`:'✦';$('lyricsCover').innerHTML=t.cover?`<img src="${t.cover}">`:'✦';$('lyricsSong').textContent=t.title;$('lyricsArtist').textContent=t.artist;$('lyricsText').textContent=t.lyrics;$('playerFavorite').textContent=favorites.has(t.id)?'♥':'♡';$('playerFavorite').classList.toggle('liked',favorites.has(t.id));audio.volume=+$('volumeBar').value;if(autoplay)audio.play().then(()=>{$('playBtn').textContent='Ⅱ';initVisualizer();}).catch(()=>{$('playBtn').textContent='▶';});}
function playIndex(i){loadTrack(i,true);}
function togglePlay(){if(current<0){if(tracks.length)loadTrack(0,true);else openPicker();return;}if(audio.paused){audio.play().then(()=>{$('playBtn').textContent='Ⅱ';initVisualizer();}).catch(()=>{});}else{audio.pause();$('playBtn').textContent='▶';}}
function next(){if(!tracks.length)return;let n=shuffle?Math.floor(Math.random()*tracks.length):current+1;if(n>=tracks.length)n=repeat?0:0;loadTrack(n,true);}
function previous(){if(!tracks.length)return;if(audio.currentTime>3){audio.currentTime=0;return;}loadTrack((current-1+tracks.length)%tracks.length,true);}
function toggleFavorite(i){const t=tracks[i];if(!t)return;favorites.has(t.id)?favorites.delete(t.id):favorites.add(t.id);renderAll();if(i===current){$('playerFavorite').textContent=favorites.has(t.id)?'♥':'♡';$('playerFavorite').classList.toggle('liked',favorites.has(t.id));}}
$('playerFavorite').onclick=()=>{if(current>=0)toggleFavorite(current);};$('playBtn').onclick=togglePlay;$('nextBtn').onclick=next;$('prevBtn').onclick=previous;
$('shuffleBtn').onclick=()=>{shuffle=!shuffle;$('shuffleBtn').classList.toggle('active',shuffle);};
$('repeatBtn').onclick=()=>{repeat=!repeat;$('repeatBtn').classList.toggle('active',repeat);audio.loop=repeat;};
audio.addEventListener('ended',()=>{if(!repeat)next();});audio.addEventListener('loadedmetadata',()=>{$('duration').textContent=fmt(audio.duration);});
audio.addEventListener('timeupdate',()=>{ $('currentTime').textContent=fmt(audio.currentTime);$('seekBar').value=audio.duration?audio.currentTime/audio.duration*1000:0;});
$('seekBar').oninput=()=>{if(audio.duration)audio.currentTime=(+$('seekBar').value/1000)*audio.duration;};
$('volumeBar').oninput=()=>audio.volume=+$('volumeBar').value;
$('searchInput').oninput=renderAll;
function showView(name){document.querySelectorAll('.view').forEach(v=>v.classList.remove('active-view'));$(name+'View').classList.add('active-view');document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name));}
document.querySelectorAll('.nav-item').forEach(b=>b.onclick=()=>showView(b.dataset.view));
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>showView(b.dataset.goto));
$('showAll').onclick=()=>showView('search');
$('createPlaylist').onclick=()=>{const name=prompt('Nama playlist baru:');if(!name?.trim())return;const p={id:String(Date.now()),name:name.trim(),ids:tracks.map(t=>t.id)};playlists.push(p);activePlaylist=p.id;renderAll();showView('playlist');};
$('lyricsToggle').onclick=()=>$('lyricsPanel').classList.toggle('closed');
$('closeLyrics').onclick=()=>$('lyricsPanel').classList.add('closed');
$('editLyrics').onclick=()=>{if(current<0)return alert('Pilih lagu terlebih dahulu.');const text=prompt('Tempel atau tulis lirik lagu:',tracks[current].lyrics);if(text!==null){tracks[current].lyrics=text;$('lyricsText').textContent=text;}};
$('backBtn').onclick=()=>showView('home');$('forwardBtn').onclick=()=>showView('search');
function initVisualizer(){if(audioCtx)return;try{audioCtx=new (window.AudioContext||window.webkitAudioContext)();analyser=audioCtx.createAnalyser();analyser.fftSize=128;sourceNode=audioCtx.createMediaElementSource(audio);sourceNode.connect(analyser);analyser.connect(audioCtx.destination);drawVisualizer();}catch(e){console.warn('Visualizer tidak tersedia:',e);}}
function drawVisualizer(){const c=$('visualizer'),ctx=c.getContext('2d'),data=new Uint8Array(analyser.frequencyBinCount);function draw(){animFrame=requestAnimationFrame(draw);analyser.getByteFrequencyData(data);ctx.clearRect(0,0,c.width,c.height);const w=c.width/data.length;for(let i=0;i<data.length;i++){const h=Math.max(2,data[i]/255*c.height);ctx.fillStyle=`hsl(${85+i*1.2},75%,65%)`;ctx.fillRect(i*w,c.height-h,Math.max(2,w-2),h);}}draw();}
renderAll();


// Search the official Spotify catalog in Spotify itself.
function openSpotifySearch(){
  const q=$('spotifyInput').value.trim();
  if(!q){$('spotifyInput').focus();return;}
  window.open('https://open.spotify.com/search/'+encodeURIComponent(q),'_blank','noopener,noreferrer');
}
$('spotifySearchBtn').addEventListener('click',openSpotifySearch);
$('spotifyInput').addEventListener('keydown',e=>{if(e.key==='Enter')openSpotifySearch();});

// Installable app prompt (shown when supported by the browser).
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('installBtn').hidden=false;});
$('installBtn').addEventListener('click',async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$('installBtn').hidden=true;});
window.addEventListener('appinstalled',()=>{$('installBtn').hidden=true;});
