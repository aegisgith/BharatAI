/* The post picture on a Delhi 2027 pass page (/delhi-pass/<link>, 16 Dec 2026).
 *
 * The organiser: Bharti gives people their pass and their social media picture. The pass page is
 * where both live: Bharti's chat, the WhatsApp answer and the pass email all link here, and the
 * "Make my post picture" button lands on #post.
 *
 * Drawn by /js/social-card.js (BhaiSocialCard, the Delhi edition for event 2), the same card the
 * Mumbai app made: the person's face, their name, the claim read off their own pass, and the
 * words to post with it. A card with a letter where the face should be is never handed over, so
 * someone with no photo on their pass chooses one here. That photo is drawn in this browser and
 * never uploaded: the pass keeps the photo the entry desk knows.
 */
(function () {
  'use strict';
  var data = {};
  try { data = JSON.parse((document.getElementById('gp-data') || {}).textContent || '{}'); } catch (e) { data = {}; }
  var $ = function (id) { return document.getElementById(id); };
  var wait = $('pp-wait'), img = $('pp-img'), save = $('pp-save'), file = $('pp-photo'), fileT = $('pp-photo-t'),
    note = $('pp-note'), cap = $('pp-cap'), copy = $('pp-copy'), sizes = document.querySelectorAll('[data-size]');
  if (!wait || !img || !save || !file || !cap || !data.pass || !window.BhaiSocialCard) return;
  var Card = window.BhaiSocialCard;

  var ua = navigator.userAgent || '';
  var iOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var size = 'square', chosen = '', result = null, shareFile = null, busy = 0;

  function user() {
    var u = {};
    for (var k in data.pass) u[k] = data.pass[k];
    u.event_id = 2;
    if (chosen) u.avatar_url = chosen;
    return u;
  }
  function say(t, err) { wait.textContent = t; wait.className = 'gp-wait' + (err ? ' gp-err' : ''); wait.hidden = false; }

  function make() {
    var u = user(), n = ++busy;
    result = null; shareFile = null; save.hidden = true;
    cap.value = Card.caption(u, { event: 2 });
    if (!u.avatar_url) {
      img.hidden = true;
      say('Choose a photo of yourself, and your picture is made here.');
      fileT.textContent = 'Choose your photo';
      return;
    }
    fileT.textContent = 'Use another photo';
    say('Making your picture…');
    Card.render(u, { size: size, event: 2 }).then(function (res) {
      if (n !== busy) return;
      if (!res || !res.dataUrl || res.photoFailed || !res.hasPhoto) {
        img.hidden = true;
        say(chosen ? 'That photo would not open. Please choose another one.' : 'The photo on your pass would not load. Choose your photo to make the picture.', true);
        fileT.textContent = 'Choose your photo';
        return;
      }
      result = res;
      img.src = res.dataUrl;
      img.hidden = false;
      wait.hidden = true;
      save.hidden = false;
      // Made now, so the share sheet opens inside the tap: an iPhone refuses a share that waits.
      try {
        fetch(res.dataUrl).then(function (r) { return r.blob(); }).then(function (b) {
          try { shareFile = new File([b], res.filename, { type: 'image/png' }); } catch (e) { shareFile = null; }
        }).catch(function () {});
      } catch (e) { /* the download still works */ }
    }).catch(function () {
      if (n === busy) say('Your picture could not be made. Check your internet, then open the page again.', true);
    });
  }

  // A phone photo is often 4,000 pixels across: drawn down to 900 before it goes on the card.
  file.addEventListener('change', function () {
    var f = file.files && file.files[0];
    if (!f) return;
    if (!/^image\//.test(f.type || '')) { say('Please choose a photo (JPG or PNG).', true); return; }
    var r = new FileReader();
    r.onload = function () {
      var im = new Image();
      im.onload = function () {
        var s = Math.min(1, 900 / Math.max(im.width, im.height));
        var cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(im.width * s)); cv.height = Math.max(1, Math.round(im.height * s));
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        try { chosen = cv.toDataURL('image/jpeg', 0.9); } catch (e) { chosen = String(r.result || ''); }
        if (note) note.textContent = 'Your photo stays on this phone. It is not uploaded, and your pass keeps its own photo.';
        make();
      };
      im.onerror = function () { say('That photo would not open. Please choose another one.', true); };
      im.src = String(r.result || '');
    };
    r.readAsDataURL(f);
  });

  Array.prototype.forEach.call(sizes, function (b) {
    b.addEventListener('click', function () {
      size = b.getAttribute('data-size') === 'story' ? 'story' : 'square';
      Array.prototype.forEach.call(sizes, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      make();
    });
  });

  save.addEventListener('click', function () {
    if (!result) return;
    if (shareFile && navigator.canShare && navigator.share) {
      var share = { files: [shareFile], title: 'Bharat AI Innovation Delhi 2027', text: cap.value };
      try { if (navigator.canShare(share)) { navigator.share(share).catch(function () {}); return; } } catch (e) { /* the download below */ }
    }
    var a = document.createElement('a');
    a.href = result.dataUrl; a.download = result.filename;
    document.body.appendChild(a); a.click(); a.remove();
    say(iOS ? 'Saved to Files. To have it in Photos, press and hold the picture and tap Save to Photos.' : 'Saved to your downloads. Post it with the words below.');
  });

  if (copy) copy.addEventListener('click', function () {
    var done = function () { copy.textContent = 'Copied'; setTimeout(function () { copy.textContent = 'Copy the words'; }, 2500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(cap.value).then(done, function () { cap.select(); try { document.execCommand('copy'); done(); } catch (e) { /* they can select it */ } });
    else { cap.select(); try { document.execCommand('copy'); done(); } catch (e) { /* they can select it */ } }
  });

  make();
  if (location.hash === '#post') { var s = $('post'); if (s && s.scrollIntoView) setTimeout(function () { s.scrollIntoView({ block: 'start' }); }, 300); }
})();
