/* global CMS, fetch */
/* eslint-disable */

// Carto Super-Espèces — widgets custom Decap CMS
//
// Decap CMS 3.12+ n'expose QUE window.h (createElement) — pas window.React,
// pas window.CMS.React, pas de hooks. Impossible donc d'écrire des composants
// stateful en classe React ou en fonctionnel-avec-hooks.
//
// Stratégie : nos widgets sont des composants fonctionnels minimalistes qui
// rendent un seul <div> via window.h, et toute la logique stateful (rendu,
// listeners, état) vit dans du JS vanille appliqué au DOM via une ref
// callback. On esquive complètement React tout en restant compatible avec
// l'arbre React de Decap.
//
// 1. cloudinary-image : input URL + bouton upload non-signé Cloudinary
// 2. ban-geocoder    : bouton qui géocode adresse + commune via api-adresse
//                      et écrit lat/lng dans les inputs frères
//
// Decap appelle CMS.registerWidget(name, control[, preview]). Le control est
// monté dans son arbre React ; on lui passe une fonction qui retourne juste
// `h('div', { ref: mount })` — rien de plus.

(function () {
  'use strict';

  if (typeof CMS === 'undefined') {
    console.error('[carto-cms] CMS global manquant — Decap pas chargé');
    return;
  }

  var h = window.h || (window.CMS && window.CMS.h);
  if (!h) {
    console.error(
      '[carto-cms] window.h indisponible — Decap CMS doit l\'exposer. ' +
        'Vérifier https://decapcms.org/docs/custom-widgets/'
    );
    return;
  }

  console.info('[carto-cms] widgets prêts (mode DOM-vanille via window.h)');

  // -----------------------------------------------------------------------
  // Config Cloudinary récupérée une fois depuis /api/cms-config (Next.js).
  // -----------------------------------------------------------------------
  var configPromise = fetch('/api/cms-config', { cache: 'no-store' })
    .then(function (r) {
      if (!r.ok) throw new Error('cms-config http ' + r.status);
      return r.json();
    })
    .catch(function (err) {
      console.warn('[carto-cms] /api/cms-config indisponible :', err.message);
      return { cloudName: '', uploadPreset: '' };
    });

  // -----------------------------------------------------------------------
  // Helper : crée un élément DOM avec attributs/styles/listeners.
  // -----------------------------------------------------------------------
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null) return;
        if (k === 'style' && typeof v === 'object') {
          Object.keys(v).forEach(function (sk) {
            node.style[sk] = v[sk];
          });
        } else if (k.indexOf('on') === 0 && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (k === 'class') {
          node.className = v;
        } else {
          node.setAttribute(k, v);
        }
      });
    }
    (children || []).forEach(function (c) {
      if (c == null || c === false) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  // =======================================================================
  // Widget cloudinary-image
  // =======================================================================
  function mountCloudinary(container, getProps) {
    if (!container || container.__cartoMounted) return;
    container.__cartoMounted = true;

    var state = {
      url: '',
      uploading: false,
      error: null,
      cloudName: '',
      uploadPreset: '',
    };

    function getValue() {
      var p = getProps();
      var v = p && p.value;
      return typeof v === 'string' ? v : (v && v.toString ? v.toString() : '');
    }

    function emit(value) {
      var p = getProps();
      if (p && typeof p.onChange === 'function') p.onChange(value);
    }

    state.url = getValue();

    var input = el('input', {
      type: 'url',
      value: state.url,
      placeholder: 'https://res.cloudinary.com/...',
      style: {
        padding: '8px 10px',
        border: '1px solid #ccc',
        borderRadius: '4px',
        fontSize: '14px',
        width: '100%',
        boxSizing: 'border-box',
      },
      onInput: function (e) {
        state.url = e.target.value;
        state.error = null;
        emit(state.url);
        renderError();
      },
    });

    var fileInput = el('input', {
      type: 'file',
      accept: 'image/*',
      onChange: function (e) {
        var file = e.target.files && e.target.files[0];
        if (file) handleFile(file);
      },
    });

    var statusSpan = el('span', { style: { color: '#666', fontSize: '13px' } });
    var errorDiv = el('div', { style: { color: '#c00', fontSize: '13px' } });
    var preview = el('img', {
      alt: 'Aperçu',
      style: {
        maxWidth: '240px',
        maxHeight: '160px',
        border: '1px solid #eee',
        borderRadius: '4px',
        display: 'none',
      },
    });

    function renderStatus() {
      statusSpan.textContent = state.uploading ? 'Upload en cours…' : '';
      fileInput.disabled = state.uploading;
    }
    function renderError() {
      errorDiv.textContent = state.error || '';
    }
    function renderPreview() {
      if (state.url) {
        preview.src = state.url;
        preview.style.display = '';
      } else {
        preview.style.display = 'none';
      }
    }
    function setUrl(v) {
      state.url = v;
      input.value = v;
      emit(v);
      renderPreview();
    }

    function handleFile(file) {
      configPromise.then(function (cfg) {
        var cloud = cfg.cloudName;
        var preset = cfg.uploadPreset;
        if (!cloud || !preset) {
          state.error =
            "Cloudinary non configuré (variables Netlify manquantes : NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET).";
          renderError();
          return;
        }
        state.uploading = true;
        state.error = null;
        renderStatus();
        renderError();
        var fd = new FormData();
        fd.append('file', file);
        fd.append('upload_preset', preset);
        fd.append('folder', 'parcours');
        fetch('https://api.cloudinary.com/v1_1/' + cloud + '/image/upload', {
          method: 'POST',
          body: fd,
        })
          .then(function (r) {
            if (!r.ok) throw new Error('Upload Cloudinary HTTP ' + r.status);
            return r.json();
          })
          .then(function (json) {
            var url = json.secure_url || json.url;
            if (!url) throw new Error('Réponse Cloudinary sans URL');
            state.uploading = false;
            renderStatus();
            setUrl(url);
          })
          .catch(function (err) {
            state.uploading = false;
            state.error = 'Échec upload : ' + err.message;
            renderStatus();
            renderError();
          });
      });
    }

    container.appendChild(
      el(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
        [
          input,
          el(
            'div',
            { style: { display: 'flex', alignItems: 'center', gap: '8px' } },
            [fileInput, statusSpan]
          ),
          errorDiv,
          preview,
        ]
      )
    );

    renderPreview();
  }

  function CloudinaryControl(props) {
    return h('div', {
      ref: function (node) {
        if (!node) return;
        node.__cartoProps = props;
        mountCloudinary(node, function () { return node.__cartoProps; });
      },
    });
  }

  function CloudinaryPreview(props) {
    var v = props.value;
    if (!v) return h('span', null, '(pas d’image)');
    return h('img', { src: v, style: { maxWidth: 320 } });
  }

  CMS.registerWidget('cloudinary-image', CloudinaryControl, CloudinaryPreview);

  // =======================================================================
  // Widget ban-geocoder
  // Pas de valeur propre — un bouton qui pousse les coords dans les inputs
  // Latitude / Longitude du même objet parent.
  // =======================================================================

  function setReactInputValue(input, value) {
    var proto = window.HTMLInputElement.prototype;
    var setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
    setter.call(input, String(value));
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function findLatLngInputs(rootEl) {
    var node = rootEl;
    var latInput = null;
    var lngInput = null;
    for (var i = 0; i < 8 && node; i++) {
      var labels = node.querySelectorAll
        ? node.querySelectorAll('label')
        : [];
      for (var j = 0; j < labels.length; j++) {
        var lbl = labels[j];
        var txt = (lbl.textContent || '').toLowerCase();
        var sibling =
          lbl.parentElement && lbl.parentElement.querySelector('input[type="number"]');
        if (!sibling) continue;
        if (!latInput && txt.indexOf('latitude') !== -1) latInput = sibling;
        if (!lngInput && txt.indexOf('longitude') !== -1) lngInput = sibling;
      }
      if (latInput && lngInput) return { latInput: latInput, lngInput: lngInput };
      node = node.parentElement;
    }
    return { latInput: latInput, lngInput: lngInput };
  }

  // Lit la valeur d'un champ frère de l'objet Établissement en remontant
  // dans le DOM jusqu'au container de l'objet, puis en cherchant le label
  // correspondant. Bien plus robuste que entry.getIn (signature Decap qui
  // change entre versions, cf. Immutable.Map en 3.x).
  function readSiblingInputValue(rootEl, labelTexts) {
    var node = rootEl;
    var wanted = labelTexts.map(function (s) { return s.toLowerCase(); });
    for (var i = 0; i < 8 && node; i++) {
      var labels = node.querySelectorAll
        ? node.querySelectorAll('label')
        : [];
      for (var j = 0; j < labels.length; j++) {
        var lbl = labels[j];
        var txt = (lbl.textContent || '').toLowerCase().trim();
        if (wanted.indexOf(txt) === -1) continue;
        var input =
          lbl.parentElement &&
          lbl.parentElement.querySelector('input, textarea');
        if (input && input.value) return input.value;
      }
      node = node.parentElement;
    }
    return '';
  }

  function mountBanGeocoder(container, getProps) {
    if (!container || container.__cartoMounted) return;
    container.__cartoMounted = true;

    var statusDiv = el('div', { style: { fontSize: '13px', color: '#444' } });
    var errorDiv = el('div', { style: { fontSize: '13px', color: '#c00' } });
    var btn = el(
      'button',
      {
        type: 'button',
        style: {
          alignSelf: 'flex-start',
          padding: '8px 14px',
          background: '#2c7a3e',
          color: 'white',
          border: '0',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '14px',
        },
      },
      ['📍 Géocoder via API Adresse (BAN)']
    );

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var adresse = readSiblingInputValue(container, ['adresse']);
      var commune = readSiblingInputValue(container, ['commune']);
      var dept = readSiblingInputValue(container, ['département', 'departement']);
      var query = [adresse, commune].filter(Boolean).join(' ').trim();
      statusDiv.textContent = '';
      errorDiv.textContent = '';
      if (!query) {
        errorDiv.textContent = 'Renseignez d’abord adresse + commune.';
        return;
      }
      var url =
        'https://api-adresse.data.gouv.fr/search/?q=' +
        encodeURIComponent(query) +
        '&limit=1' +
        (dept ? '&postcode=' + encodeURIComponent(dept) : '');
      btn.disabled = true;
      btn.textContent = 'Géocodage…';
      fetch(url)
        .then(function (r) {
          if (!r.ok) throw new Error('BAN HTTP ' + r.status);
          return r.json();
        })
        .then(function (json) {
          btn.disabled = false;
          btn.textContent = '📍 Géocoder via API Adresse (BAN)';
          var feats = json.features || [];
          if (feats.length === 0) {
            errorDiv.textContent =
              'Adresse introuvable. Vérifier la saisie ou ajuster lat/lng manuellement.';
            return;
          }
          var f = feats[0];
          var coords = f.geometry && f.geometry.coordinates;
          if (!coords) throw new Error('Réponse BAN sans coordonnées');
          var lng = coords[0];
          var lat = coords[1];
          var label = (f.properties && f.properties.label) || query;
          var score = f.properties && f.properties.score;
          var inputs = findLatLngInputs(container);
          if (inputs.latInput && inputs.lngInput) {
            setReactInputValue(inputs.latInput, lat.toFixed(6));
            setReactInputValue(inputs.lngInput, lng.toFixed(6));
            statusDiv.textContent =
              'Trouvé : ' + label + ' (score ' + Math.round((score || 0) * 100) +
              '%) — ' + lat.toFixed(6) + ', ' + lng.toFixed(6);
          } else {
            errorDiv.textContent =
              'Coords trouvées mais champs lat/lng introuvables — recopier manuellement : ' +
              lat.toFixed(6) + ', ' + lng.toFixed(6);
          }
        })
        .catch(function (err) {
          btn.disabled = false;
          btn.textContent = '📍 Géocoder via API Adresse (BAN)';
          errorDiv.textContent = 'Erreur : ' + err.message;
        });
    });

    container.appendChild(
      el(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: '6px' } },
        [btn, statusDiv, errorDiv]
      )
    );
  }

  function BanGeocoderControl(props) {
    return h('div', {
      ref: function (node) {
        if (!node) return;
        node.__cartoProps = props;
        mountBanGeocoder(node, function () { return node.__cartoProps; });
      },
    });
  }

  CMS.registerWidget('ban-geocoder', BanGeocoderControl);
})();
