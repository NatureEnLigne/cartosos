/* global CMS, fetch */

// Carte SOS Serpents, tortues, grenouilles : extensions de l'admin Decap.
//
// Decap CMS 3.x n'expose que window.h (createElement) : ni React, ni hooks.
// Les widgets rendent donc un seul <div> via window.h, et toute la logique
// vit en JS vanille appliqué au DOM via une ref callback.
//
// ban-geocoder : bouton qui géocode adresse + commune via la Géoplateforme
// (Base Adresse Nationale) et remplit latitude et longitude dans les champs
// voisins (et le département, si le formulaire en a un).
//
// Les liens « Statistiques » et « Aide » sont dans index.html : Decap 3.x
// n'offre pas d'API pour ajouter des liens à sa barre de navigation.

(function () {
  'use strict';

  if (typeof CMS === 'undefined') {
    console.error('[carto-cms] CMS global manquant : Decap pas chargé');
    return;
  }

  var h = window.h || (window.CMS && window.CMS.h);
  if (!h) {
    console.error('[carto-cms] window.h indisponible : Decap CMS doit l\'exposer.');
    return;
  }


  // -----------------------------------------------------------------------
  // Helpers DOM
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

  // Écrit dans un input contrôlé par React : passer par le setter natif puis
  // émettre l'événement, sinon React ignore la valeur.
  function setReactInputValue(input, value) {
    var proto = window.HTMLInputElement.prototype;
    var setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
    setter.call(input, String(value));
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // Decap ajoute « (optionnel) » au libellé des champs facultatifs : on
  // l'enlève avant de comparer, sinon « Adresse (optionnel) » ne serait
  // jamais reconnu comme le champ « Adresse ».
  function normalize(s) {
    return (s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/\s*\([^)]*\)\s*$/, '')
      .trim();
  }

  // Cherche l'input d'un champ voisin par son libellé, en remontant dans le
  // DOM depuis le widget. Plus robuste que les API internes de Decap, qui
  // changent d'une version à l'autre.
  function findInputByLabel(rootEl, labelTexts, selector) {
    var wanted = labelTexts.map(normalize);
    var node = rootEl;
    for (var i = 0; i < 10 && node; i++) {
      var labels = node.querySelectorAll ? node.querySelectorAll('label') : [];
      for (var j = 0; j < labels.length; j++) {
        var lbl = labels[j];
        if (wanted.indexOf(normalize(lbl.textContent)) === -1) continue;
        // Decap relie chaque libellé à son champ par l'attribut for ; le
        // parent commun, lui, change d'une version à l'autre.
        var byId = lbl.htmlFor && document.getElementById(lbl.htmlFor);
        if (byId && byId.matches(selector || 'input, textarea')) return byId;
        var input = lbl.parentElement && lbl.parentElement.querySelector(selector || 'input, textarea');
        if (input) return input;
      }
      node = node.parentElement;
    }
    return null;
  }

  function readValue(rootEl, labelTexts) {
    var input = findInputByLabel(rootEl, labelTexts);
    return input ? input.value.trim() : '';
  }

  // =======================================================================
  // Widget ban-geocoder
  // =======================================================================
  var GEOCODER_URL = 'https://data.geopf.fr/geocodage/search';
  var BUTTON_LABEL = '📍 Trouver les coordonnées de l’adresse';

  function mountBanGeocoder(container) {
    if (!container || container.__cartoMounted) return;
    container.__cartoMounted = true;

    var statusDiv = el('div', { style: { fontSize: '13px', color: '#445733' } });
    var errorDiv = el('div', { style: { fontSize: '13px', color: '#943F2B' } });
    var btn = el(
      'button',
      {
        type: 'button',
        style: {
          alignSelf: 'flex-start',
          padding: '8px 14px',
          background: '#445733',
          color: 'white',
          border: '0',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '14px',
        },
      },
      [BUTTON_LABEL]
    );

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var adresse = readValue(container, ['adresse']);
      var commune = readValue(container, ['commune']);
      var codePostal = readValue(container, ['code postal']);
      var query = [adresse, codePostal, commune].filter(Boolean).join(' ').trim();
      statusDiv.textContent = '';
      errorDiv.textContent = '';
      if (!commune) {
        errorDiv.textContent = 'Renseignez au moins la commune.';
        return;
      }
      var url = GEOCODER_URL + '?limit=1&q=' + encodeURIComponent(query);
      if (/^\d{5}$/.test(codePostal)) url += '&postcode=' + codePostal;

      btn.disabled = true;
      btn.textContent = 'Recherche…';
      fetch(url)
        .then(function (r) {
          if (!r.ok) throw new Error('géocodeur HTTP ' + r.status);
          return r.json();
        })
        .then(function (json) {
          var f = (json.features || [])[0];
          if (!f || !f.geometry) {
            errorDiv.textContent =
              'Adresse introuvable. Vérifiez la saisie, ou saisissez latitude et longitude à la main.';
            return;
          }
          var lng = f.geometry.coordinates[0];
          var lat = f.geometry.coordinates[1];
          var p = f.properties || {};
          var depcode = p.depcode || String(p.context || '').split(',')[0].trim();

          var latInput = findInputByLabel(container, ['latitude'], 'input');
          var lngInput = findInputByLabel(container, ['longitude'], 'input');
          if (!latInput || !lngInput) {
            errorDiv.textContent =
              'Coordonnées trouvées mais champs introuvables, à recopier : ' +
              lat.toFixed(6) + ', ' + lng.toFixed(6);
            return;
          }
          setReactInputValue(latInput, lat.toFixed(6));
          setReactInputValue(lngInput, lng.toFixed(6));

          var depInput = findInputByLabel(container, ['département'], 'input');
          if (depInput && depcode) setReactInputValue(depInput, depcode);

          var score = Math.round((p.score || 0) * 100);
          statusDiv.textContent =
            'Trouvé : ' + (p.label || query) + ' (fiabilité ' + score + ' %).';
          if (score < 60) {
            errorDiv.textContent =
              'Fiabilité faible : vérifiez le point sur la carte après publication, ou précisez l’adresse.';
          }
        })
        .catch(function (err) {
          errorDiv.textContent = 'Erreur : ' + err.message;
        })
        .finally(function () {
          btn.disabled = false;
          btn.textContent = BUTTON_LABEL;
        });
    });

    container.appendChild(
      el('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px' } }, [
        btn,
        statusDiv,
        errorDiv,
      ])
    );
  }

  function BanGeocoderControl() {
    return h('div', {
      ref: function (node) {
        if (node) mountBanGeocoder(node);
      },
    });
  }

  CMS.registerWidget('ban-geocoder', BanGeocoderControl);
})();
