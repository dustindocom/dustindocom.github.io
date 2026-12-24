/* Apple Music data for Various Artists by DD: charts (prebuilt JSON), search and preview lookup (iTunes, via JSONP so no CORS setup is needed). */
(function(w){
'use strict';
var jid=0;
function jsonp(url,ms){
  return new Promise(function(res,rej){
    var n='__va'+(++jid)+'_'+Date.now().toString(36),sc=document.createElement('script');
    var t=setTimeout(function(){done();rej(new Error('timeout'))},ms||8000);
    function done(){clearTimeout(t);try{delete w[n]}catch(e){w[n]=undefined}if(sc.parentNode)sc.parentNode.removeChild(sc)}
    w[n]=function(d){done();res(d)};
    sc.onerror=function(){done();rej(new Error('load'))};
    sc.src=url+(url.indexOf('?')<0?'?':'&')+'callback='+n;
    document.head.appendChild(sc);
  });
}
var GMAP=[
  [/hip.?hop|rap/i,'hip'],[/r&b|soul/i,'rnb'],[/country|folk|americana|bluegrass/i,'ctry'],[/electronic|dance|house|techno|edm/i,'elec'],
  [/latin|reggaeton|urbano|salsa|bachata/i,'lat'],[/jazz|funk|blues/i,'jazz'],
  [/afro|reggae|dancehall|world/i,'afro'],[/rock|alternative|metal|punk/i,'rock'],[/pop|indie/i,'pop']
];
function genreKey(name){
  name=name||'';
  for(var i=0;i<GMAP.length;i++)if(GMAP[i][0].test(name))return GMAP[i][1];
  return 'pop';
}
function bigArt(u){return u?u.replace(/\d+x\d+(bb)?(?=\.)/,'300x300bb'):''}
function mapTrack(r){
  return {id:String(r.trackId),t:r.trackName,a:r.artistName,art:bigArt(r.artworkUrl100),prev:r.previewUrl||'',url:r.trackViewUrl||'',g:genreKey(r.primaryGenreName),e:r.trackExplicitness==='explicit'?1:0,y:yr(r),aid:r.artistId||0,al:r.collectionId||0,an:r.collectionName||''};
}
function yr(r){return +String(r.releaseDate||'').slice(0,4)||0}
/* The chart files keep each song's place in the overall order (o) in a separate `order` list, so a song's own line only
   changes when its data does (see packSongs in scripts/build-charts.mjs). This puts o back on each song. Older files
   carry o on each song and have no `order`, so they pass through as they are. */
function unpackSongs(d){
  if(d&&d.order&&d.songs){d.songs.forEach(function(s,i){s.o=d.order[i]});delete d.order}
  return d;
}
function find(q,ms){return jsonp('https://itunes.apple.com/lookup?country=US&'+q,ms||12000).then(function(d){return d.results||[]})}
function mapAlbum(r){return {id:r.collectionId,t:r.collectionName,a:r.artistName,aid:r.artistId,art:bigArt(r.artworkUrl100),y:yr(r),n:r.trackCount||0,e:r.collectionExplicitness==='explicit'?1:0}}
var ok=function(r){return r&&r.kind==='song'&&r.trackId&&r.previewUrl};
/* explicit songs are allowed, but when Apple also has a clean version of the same song, keep only the clean one */
function nk(s){return (s||'').toLowerCase().replace(/\(.*?\)|\[.*?\]/g,'').replace(/[^a-z0-9]/g,'')}
function preferClean(rs){
  var clean={};rs.forEach(function(r){if(r.trackExplicitness!=='explicit')clean[nk(r.artistName)+'|'+nk(r.trackName)]=1});
  return rs.filter(function(r){return r.trackExplicitness!=='explicit'||!clean[nk(r.artistName)+'|'+nk(r.trackName)]});
}
w.VAApi={
  genreKey:genreKey,
  /* The catalog lives on the `charts` branch of the public va-charts repo (the bot commits it there a few times a day), read
     straight from GitHub. Until that repo is set up, it comes from the site repo's `charts` branch (CHARTS_OLD), which stops
     answering once the site repo is private. Last, a local data/charts.json (node va/scripts/get-data.mjs) for working offline. */
  CHARTS_URL:'https://raw.githubusercontent.com/dustindocom/va-charts/charts/charts.json',
  CHARTS_OLD:'https://raw.githubusercontent.com/dustindocom/dustindocom.github.io/charts/charts.json',
  /* charts.json is small (hot chart, hot by genre, top of each list). The library sits beside it, two files per genre, read
     from the same place charts.json came from: library/<genre>.json (the core) and library/deep-<genre>.json (the rest). */
  dataBase:'',
  loadCharts:function(){
    var A=w.VAApi,get=function(u){return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('charts '+r.status);return r.json()})};
    var from=function(u){return get(u).then(function(d){A.dataBase=u.replace(/charts\.json$/,'');return unpackSongs(d)})};
    return from(A.CHARTS_URL).catch(function(){return from(A.CHARTS_OLD)}).catch(function(){return from('data/charts.json')});
  },
  loadPart:function(g){
    return fetch(w.VAApi.dataBase+'library/'+g+'.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('library '+r.status);return r.json()}).then(unpackSongs);
  },
  /* byGenre: term is a genre name and only songs Apple files under it come back */
  search:function(term,byGenre){
    /* 200 is the most iTunes returns. pos keeps Apple's own order, which the app blends into its relevance score. */
    var u='https://itunes.apple.com/search?media=music&entity=song&country=US&limit=200'+(byGenre?'&attribute=genreIndex':'')+'&term='+encodeURIComponent(term);
    return jsonp(u,12000).then(function(d){return preferClean((d.results||[]).filter(ok)).map(function(r,i){var x=mapTrack(r);x.pos=i;return x})});
  },
  lookupMany:function(ids){
    var chunks=[];for(var i=0;i<ids.length;i+=50)chunks.push(ids.slice(i,i+50));
    return Promise.all(chunks.map(function(c){
      return jsonp('https://itunes.apple.com/lookup?country=US&id='+c.join(',')).then(function(d){return (d.results||[]).filter(function(r){return r.trackId}).map(mapTrack)}).catch(function(){return []});
    })).then(function(r){return [].concat.apply([],r)});
  },
  /* type-ahead: artists and songs that match what has been typed so far */
  suggest:function(term){
    var base='https://itunes.apple.com/search?media=music&country=US&term='+encodeURIComponent(term);
    return Promise.all([
      jsonp(base+'&entity=musicArtist&limit=4').catch(function(){return {results:[]}}),
      jsonp(base+'&entity=song&limit=8').catch(function(){return {results:[]}})
    ]).then(function(r){
      var out=[],seen={};
      (r[0].results||[]).forEach(function(x){var k='a:'+x.artistName.toLowerCase();if(x.artistName&&!seen[k]){seen[k]=1;out.push({type:'artist',text:x.artistName})}});
      preferClean((r[1].results||[]).filter(ok)).forEach(function(x){var k='s:'+x.trackName.toLowerCase()+x.artistName.toLowerCase();if(!seen[k]){seen[k]=1;out.push({type:'song',text:x.trackName,sub:x.artistName,art:bigArt(x.artworkUrl100).replace('300x300','100x100')})}});
      return out.slice(0,8);
    });
  },
  /* Apple's id for a song's artist (the first one named), by the song, or by name if Apple no longer has the song */
  artistOf:function(trackId,name){
    return find('id='+encodeURIComponent(trackId)).then(function(r){
      if(r[0]&&r[0].artistId) return r[0].artistId;
      return jsonp('https://itunes.apple.com/search?media=music&entity=musicArtist&country=US&limit=1&term='+encodeURIComponent(name),12000).then(function(d){var x=(d.results||[])[0];if(!x)throw new Error('no artist');return x.artistId});
    });
  },
  /* {name, genre, songs, albums}, both lists in Apple's order, most popular first. Songs include other artists' songs they feature on.
     Songs come from an artist search: the lookup by artist id puts remixes ahead of the hits for some artists */
  artist:function(aid){
    return find('id='+aid+'&entity=album&limit=200').then(function(r){
      var a=r.filter(function(x){return x.wrapperType==='artist'})[0]; if(!a) throw new Error('no artist');
      return jsonp('https://itunes.apple.com/search?media=music&entity=song&attribute=artistTerm&country=US&limit=200&term='+encodeURIComponent(a.artistName),12000).then(function(d){
        return {id:a.artistId,name:a.artistName,genre:a.primaryGenreName||'',songs:preferClean((d.results||[]).filter(ok)).map(mapTrack),
          albums:r.filter(function(x){return x.wrapperType==='collection'&&x.artistId===a.artistId}).map(mapAlbum)};
      });
    });
  },
  /* an album and its songs, in track order */
  album:function(cid){
    return find('id='+cid+'&entity=song&limit=200').then(function(r){
      var c=r.filter(function(x){return x.wrapperType==='collection'})[0]; if(!c) throw new Error('no album');
      var al=mapAlbum(c);al.songs=r.filter(ok).map(mapTrack);return al;
    });
  },
  lookup:function(id){
    return jsonp('https://itunes.apple.com/lookup?country=US&id='+encodeURIComponent(id)).then(function(d){
      var r=(d.results||[])[0];return r?mapTrack(r):null;
    });
  }
};
})(window);
 