// Add your Supabase project URL and anon key after creating the backend.
const SUPABASE_URL = 'https://crbuhxpxbigkwizjtgjq.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_KWYUV_Ub1WhUn1FSXD6ItQ_1Qqh1tWQ';
const BUCKET = 'public-music';
const configured = SUPABASE_URL.startsWith('https://') && !SUPABASE_URL.includes('PASTE_') && !SUPABASE_ANON_KEY.includes('PASTE_');
const $ = (id) => document.getElementById(id);
const list = $('trackList'), player = $('audioPlayer');
let supabase = null, allTracks = [];

function message(id, text, error=false){ const el=$(id); el.textContent=text; el.style.color=error?'#ff9b9b':'#c2b2ff'; }
function safeText(value){ return String(value ?? ''); }
function renderTracks(tracks){
  list.replaceChildren(); $('trackCount').textContent = `${tracks.length} ${tracks.length===1?'track':'tracks'}`;
  if(!tracks.length){ const p=document.createElement('p');p.className='muted';p.textContent='No public songs yet. Be the first to share your sound!';list.append(p);return; }
  tracks.forEach(track=>{
    const card=document.createElement('article');card.className='track';
    const cover=document.createElement('div');cover.className='cover';cover.textContent='♫';
    const meta=document.createElement('div');meta.className='track-meta';
    const title=document.createElement('strong');title.textContent=safeText(track.title);
    const detail=document.createElement('span');detail.textContent=`${safeText(track.artist)} · ${safeText(track.genre||'Independent')}`;
    meta.append(title,detail);
    const play=document.createElement('button');play.type='button';play.textContent='▶';play.setAttribute('aria-label',`Play ${safeText(track.title)}`);
    play.addEventListener('click',()=>playTrack(track));card.append(cover,meta,play);list.append(card);
  });
}
function playTrack(track){
  player.src=track.audio_url; $('nowTitle').textContent=track.title; $('nowArtist').textContent=track.artist;
  $('player').hidden=false; player.play().catch(()=>{});
}
async function loadTracks(){
  if(!supabase){ $('trackCount').textContent='Setup needed';list.innerHTML='<p class="muted">Public Library is ready for setup. Follow SETUP.md to connect cloud storage.</p>';return; }
  const {data,error}=await supabase.from('tracks').select('id,title,artist,genre,audio_url,created_at').eq('status','published').order('created_at',{ascending:false}).limit(100);
  if(error){message('uploadMessage',error.message,true);return;}
  allTracks=data||[];renderTracks(allTracks);
}
async function refreshAuth(){
  if(!supabase)return;
  const {data}=await supabase.auth.getSession();const user=data.session?.user;
  $('authArea').hidden=!!user;$('userArea').hidden=!user;$('uploadForm').hidden=!user;
  if(user)$('userLabel').textContent=`Signed in: ${user.email}`;
}
$('searchInput').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();renderTracks(allTracks.filter(t=>`${t.title} ${t.artist} ${t.genre||''}`.toLowerCase().includes(q)));});
$('signupBtn').addEventListener('click',async()=>{if(!supabase)return;const email=$('email').value.trim(),password=$('password').value;if(!email||password.length<6){message('authMessage','Enter a valid email and a password of at least 6 characters.',true);return;}const {error}=await supabase.auth.signUp({email,password});message('authMessage',error?error.message:'Account request sent. Check your email if confirmation is enabled.',!!error);await refreshAuth();});
$('loginBtn').addEventListener('click',async()=>{if(!supabase)return;const {error}=await supabase.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});message('authMessage',error?error.message:'Signed in successfully.',!!error);await refreshAuth();});
$('logoutBtn').addEventListener('click',async()=>{await supabase.auth.signOut();await refreshAuth();});
$('uploadForm').addEventListener('submit',async e=>{
  e.preventDefault();if(!supabase)return;
  const {data:{user}}=await supabase.auth.getUser();if(!user){message('uploadMessage','Please sign in first.',true);return;}
  const file=$('audioFile').files[0];if(!file)return;
  const allowed=['audio/mpeg','audio/mp4','audio/wav','audio/ogg','audio/x-wav'];
  if(!file.type.startsWith('audio/')){message('uploadMessage','Please choose an audio file.',true);return;}
  if(file.size>20*1024*1024){message('uploadMessage','File is larger than 20 MB. Please choose a smaller file.',true);return;}
  if(!$('rightsConfirm').checked){message('uploadMessage','Please confirm you have the rights to share this recording.',true);return;}
  $('uploadBtn').disabled=true;message('uploadMessage','Uploading your song…');
  const ext=(file.name.split('.').pop()||'mp3').toLowerCase().replace(/[^a-z0-9]/g,'');
  const path=`${user.id}/${crypto.randomUUID()}.${ext}`;
  const {error:storageError}=await supabase.storage.from(BUCKET).upload(path,file,{contentType:file.type||'audio/mpeg',upsert:false});
  if(storageError){message('uploadMessage',storageError.message,true);$('uploadBtn').disabled=false;return;}
  const {data:{publicUrl}}=supabase.storage.from(BUCKET).getPublicUrl(path);
  const {error:dbError}=await supabase.from('tracks').insert({user_id:user.id,title:$('songTitle').value.trim(),artist:$('artistName').value.trim(),genre:$('genre').value.trim(),audio_path:path,audio_url:publicUrl,status:'published'});
  if(dbError){await supabase.storage.from(BUCKET).remove([path]);message('uploadMessage',dbError.message,true);}else{$('uploadForm').reset();message('uploadMessage','Uploaded! Your song is now in the Public Library.');await loadTracks();}
  $('uploadBtn').disabled=false;
});
if(configured && window.supabase){supabase=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);supabase.auth.onAuthStateChange(()=>refreshAuth());refreshAuth();loadTracks();}
else {message('authMessage','Backend setup is not connected yet. Follow SETUP.md first.');loadTracks();}
