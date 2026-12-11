(function(){

var ADDITIONAL_INFO='<table width="100%" style="margin-top:24px;border-collapse:collapse;font-family:Arial,sans-serif"><tr><td style="background:#faf6ef;border:1px solid #e8dcc6;border-left:3px solid #005561;padding:14px 16px;border-radius:4px"><strong style="color:#005561;font-size:11px;display:block;margin-bottom:8px">ADDITIONAL INFORMATION</strong><p style="margin:0 0 6px;font-size:11px;color:#333;line-height:1.5">All passport and visa requirements are the responsibility of the traveller.</p><p style="margin:0 0 6px;font-size:11px;color:#333;line-height:1.5">For visa, passport and entry requirements, please visit Sherpa: <a href="https://apply.joinsherpa.com/travel-restrictions" style="color:#005561">Visa and Travel Requirements for every destination</a></p><p style="margin:0 0 6px;font-size:11px;color:#333;line-height:1.5">If you need a visa, Visas Direct can arrange it for you: <a href="https://visasdirect.com.au/" style="color:#005561">Visas Direct</a></p><p style="margin:0 0 6px;font-size:11px;color:#333;line-height:1.5">For local safety advice, please visit: <a href="https://www.smartraveller.gov.au/" style="color:#005561">Smartraveller</a></p><p style="margin:0 0 6px;font-size:11px;color:#333;line-height:1.5">All prices indicated are subject to change and availability. In the event of a refund request, some taxes may not be refunded.</p><p style="margin:0;font-size:11px;color:#333;line-height:1.5">For more information on these topics, please contact your dedicated team.</p></td></tr></table>';

var ADDITIONAL_INFO_DOMESTIC='<table width="100%" style="margin-top:24px;border-collapse:collapse;font-family:Arial,sans-serif"><tr><td style="background:#faf6ef;border:1px solid #e8dcc6;border-left:3px solid #005561;padding:14px 16px;border-radius:4px"><strong style="color:#005561;font-size:11px;display:block;margin-bottom:8px">ADDITIONAL INFORMATION</strong><p style="margin:0 0 4px;font-size:10px;color:#333;line-height:1.35">All prices indicated are subject to change and availability.</p><p style="margin:0 0 4px;font-size:10px;color:#333;line-height:1.35">All standard domestic airfares are non refundable, unless a refundable fare is specified / requested (i.e. Flex.)</p><p style="margin:0 0 4px;font-size:10px;color:#333;line-height:1.35">Airline change fees for domestic flights range from $50-110 per person, per flight, and are in addition to fare/tax difference.</p><p style="margin:0 0 4px;font-size:10px;color:#333;line-height:1.35">Jetstar flights and Virgin Lite fares cannot be cancelled or held in credit.</p><p style="margin:0;font-size:10px;color:#333;line-height:1.35">For more information on these topics, please contact your dedicated team.</p></td></tr></table>';

var IMPORTANT_NOTICE='<table width="100%" style="margin:8px 0 20px 0;border-collapse:collapse"><tr><td style="padding:7px 12px;border:1px solid #e0e0e0;border-radius:3px;background:#fafafa"><span style="font-size:9px;color:#999;line-height:1.8;font-family:Arial,sans-serif">· All prices are subject to change until tickets are issued, even if tentatively holding.<br>· Airlines reserve the right to change surcharges, fare levels and taxes without notice.<br>· Service fees are not included in your quote and will be charged at time of invoicing per schedule of fees.</span></td></tr></table>';

var CAR_WARNING='<table width="100%" style="margin:16px 0;border-collapse:collapse"><tr><td><div style="background:#fff;border:2px solid #DB504A;border-radius:6px;padding:12px 14px"><strong style="color:#DB504A;font-size:11px;display:block;margin-bottom:6px">⚠️ CAR RENTAL IMPORTANT INFORMATION</strong><ul style="font-size:10px;color:#333;margin:0;padding-left:18px;line-height:1.4"><li style="margin-bottom:4px">You will need a PHYSICAL credit card (not debit) in the main driver\'s name upon pick up.</li><li style="margin-bottom:4px">Bookings with personal memberships attached i.e. Hertz Gold/Avis Wizard will override any chargeback of the rental to your travel agent and charge your card.</li><li>For international rentals: International drivers license may be required.</li></ul></div></td></tr></table>';

// ── Helpers ───────────────────────────────────────────────────────────────────
// Sabre runs our script inside a child iframe - all UI elements live in parent
var _pd=(window.parent&&window.parent.document)||document;
// Already loaded (favourite clicked again)? Don't start a second copy - just open the panel.
if(_pd.__mtgTidyLoaded){
  if(_pd.__mtgTidyVersion!=='table'){alert('The standard TIDY is already running. Refresh Sabre, then click the TIDY table favourite.');return;}
  if(_pd.querySelector('.trip-proposal-share-modal')&&typeof _pd.__mtgTidyShow==='function')_pd.__mtgTidyShow();
  return;
}
_pd.__mtgTidyLoaded=true;
_pd.__mtgTidyVersion='table';
function getIframe(){return _pd.querySelector('.share-container iframe');}
function getSrcdoc(){var i=getIframe();return i?i.getAttribute('srcdoc'):null;}
function parseSrcdoc(html){return new DOMParser().parseFromString(html,'text/html');}
function getProposalType(doc){return doc.querySelector('[class*="proposal-compact"]')?'proposal-compact':'proposal-enhanced';}

function findOptions(doc,pType){
  var opts=[],seen={};
  doc.querySelectorAll('table[id]').forEach(function(t){
    var m=(t.id||'').match(/^proposal-(?:enhanced|compact)-(\d+)-(air|hotel|car)-option$/);
    if(!m)return;
    var num=m[1],type=m[2],key=num+'-'+type;
    if(seen[key])return;
    seen[key]=true;
    var icon=type==='air'?'✈':type==='hotel'?'🏨':'🚗';
    var displayType=type==='air'?'Flight':type==='hotel'?'Hotel':'Car';
    var titleEl=doc.getElementById(pType+'-'+num+'-'+type+'-segment-title');
    var label=(titleEl?titleEl.textContent.trim():'')||(displayType+' Option '+num);
    // Flights are numbered, not "options" (1MTG). Default names get renumbered in date order on Apply.
    var isDefaultLabel=false;
    if(type==='air'&&/^Flight Option \d+$/i.test(label)){label=label.replace(/^Flight Option (\d+)$/i,'Flight $1');isDefaultLabel=true;}
    var priceEl=doc.getElementById(pType+'-'+num+'-'+type+'-total-price');
    var price='';
    if(priceEl){var pm=priceEl.textContent.replace(/\s+/g,' ').trim().match(/([\d,]+\.\d{2})/);if(pm)price=pm[1];}
    opts.push({key:key,num:num,type:type,label:label,icon:icon,price:price,isDefaultLabel:isDefaultLabel});
  });
  return opts;
}

// ── DOM transforms ────────────────────────────────────────────────────────────
function applyTransforms(doc,pType,selectedKeys,priceOverrides,hasCarOption,tripType){

  // 1. Colour option titles
  ['air','hotel','car'].forEach(function(type){
    doc.querySelectorAll('[id*="-'+type+'-segment-title"]').forEach(function(el){el.style.color='#005561';});
  });
  doc.querySelectorAll('strong').forEach(function(el){
    if(/^(Flight|Hotel|Car) Option \d+$/.test(el.textContent.trim()))el.style.color='#005561';
  });

  // 2. Remove emission, seats, meal labels
  doc.querySelectorAll('[id*="-emission-label"],[id*="-seats-label"],[id*="-meal-label"]').forEach(function(el){
    var next=el.nextSibling;
    while(next&&next.nodeType===3)next=next.nextSibling;
    if(next&&next.tagName==='SPAN')next.parentNode.removeChild(next);
    el.parentNode.removeChild(el);
  });

  // 3. Extract passenger summary then remove price breakdown (enhanced only)
  doc.querySelectorAll('.proposal-enhanced-price-break-down-table-wrapper').forEach(function(wrapper){
    var optTable=wrapper;
    while(optTable&&!(/proposal-enhanced-\d+-(air|hotel|car)-option/.test(optTable.id||'')))optTable=optTable.parentNode;
    if(optTable&&/proposal-enhanced-\d+-air-option/.test(optTable.id||'')){
      var paxParts=[];
      wrapper.querySelectorAll('[id*="price-break-down-table-"][id$="-row"]').forEach(function(row){
        var cells=row.querySelectorAll('td');
        if(cells.length<5)return;
        var pt=cells[0].textContent.trim();
        var qty=cells[4].textContent.trim().replace('x ','');
        if(pt&&qty)paxParts.push(qty+'x '+pt);
      });
      if(paxParts.length){
        var num=(optTable.id.match(/proposal-enhanced-(\d+)-air-option/)||[])[1];
        var headerTable=doc.getElementById('proposal-enhanced-'+num+'-air-header');
        if(headerTable){
          var fnRow=doc.createElement('tr');
          fnRow.innerHTML='<td colspan="2" style="padding:6px 16px 8px;font-size:10px;color:#666;border-top:1px solid #e5e5e5;text-align:right;">Quoted price includes: '+paxParts.join(' · ')+'</td>';
          var tbody=headerTable.querySelector('tbody')||headerTable;
          tbody.appendChild(fnRow);
        }
      }
    }
    var tr=wrapper;while(tr&&tr.tagName!=='TR')tr=tr.parentNode;
    if(tr)tr.parentNode.removeChild(tr);
  });

  // 4. Remove hotel images
  doc.querySelectorAll('[id*="-hotel-images"]').forEach(function(el){
    var tr=el;while(tr&&tr.tagName!=='TR')tr=tr.parentNode;
    if(tr)tr.parentNode.removeChild(tr);
  });

  // 5. Remove emission rows for compact
  if(pType==='proposal-compact'){
    doc.querySelectorAll('[id*="-emission"]').forEach(function(el){
      var tr=el;while(tr&&tr.tagName!=='TR')tr=tr.parentNode;
      if(tr)tr.parentNode.removeChild(tr);
    });
  }

  // 6. Fix outer centering only - the body-level td that centers everything
  doc.querySelectorAll('td[align="center"][width="100%"]').forEach(function(el){
    el.setAttribute('align','left');
  });

  // 7. Apply price overrides
  Object.keys(priceOverrides).forEach(function(key){
    var newPrice=priceOverrides[key];
    if(!newPrice)return;
    var parts=key.split('-'),num=parts[0],type=parts[1];
    var priceEl=doc.getElementById(pType+'-'+num+'-'+type+'-total-price');
    if(!priceEl)return;
    var walker=doc.createTreeWalker(priceEl,NodeFilter.SHOW_TEXT,null,false);
    var node,last=null;
    while((node=walker.nextNode())){if(/[\d,]+\.\d{2}/.test(node.nodeValue))last=node;}
    if(last)last.nodeValue=last.nodeValue.replace(/[\d,]+\.\d{2}/,newPrice);
  });

  // 8. Hide unselected options + spacers
  doc.querySelectorAll('table[id]').forEach(function(t){
    var m=(t.id||'').match(/^proposal-(?:enhanced|compact)-(\d+)-(air|hotel|car)-option$/);
    if(!m)return;
    if(!selectedKeys[m[1]+'-'+m[2]]){
      t.style.display='none';
      var next=t.nextSibling;
      while(next&&next.nodeType===3)next=next.nextSibling;
      if(next&&next.getAttribute&&next.getAttribute('role')==='none')next.style.display='none';
    }
  });

  // 9. Max width
  var preview=doc.getElementById('trip-preview');
  if(preview){preview.setAttribute('width','1000');preview.style.maxWidth='1000px';}

  // 9b. Restyle header - minimal: small logo left, proposal ID chip right
  var headerRow=doc.querySelector('.proposal-enhanced-main-header-row,.proposal-compact-main-header-row');
  if(headerRow){
    // Get existing logo img src
    var logoImg=doc.getElementById(pType+'-agency-logo-header');
    var logoSrc=logoImg?logoImg.querySelector('img')?logoImg.querySelector('img').getAttribute('src'):'':'';
    // Get proposal ID
    var propIdEl=doc.getElementById(pType+'-proposal-id');
    var propId=propIdEl?propIdEl.textContent.trim():'';
    // Extract passenger name before header is replaced (element will be wiped)
    var paxElPre=doc.getElementById(pType+'-passengers-list');
    var paxNameCached=paxElPre?paxElPre.textContent.trim():'';
    // Build clean header
    headerRow.innerHTML='<td style="padding:10px 16px;border-bottom:1px solid #ebebeb">'
      +'<table width="100%" border="0" cellpadding="0" cellspacing="0"><tr>'
      +'<td style="vertical-align:middle">'
      +(logoSrc?'<img src="'+logoSrc+'" style="height:48px;width:auto;display:block" alt="Agency logo"/>':'')
      +'</td>'
      +'<td style="vertical-align:middle;text-align:right">'
      +(propId?'<span style="display:inline-block;border:1px solid #e0e0e0;border-radius:4px;padding:2px 10px;font-size:9px;color:#666;font-family:Arial,sans-serif">Trip Proposal ID: <strong style="color:#333">'+propId+'</strong></span>':'')
      +'</td>'
      +'</tr></table>'
      +'</td>';
  }
  var bodyEl=doc.getElementById(pType==='proposal-compact'?'proposal-compact-body':'proposal-enhanced-body');
  if(bodyEl){
    var noticeRow=doc.createElement('tr');
    noticeRow.innerHTML='<td>'+IMPORTANT_NOTICE+(hasCarOption?CAR_WARNING:'')+'</td>';
    bodyEl.parentNode.insertBefore(noticeRow,bodyEl);
  }

  // 11. Passenger name block
  if(paxNameCached){
    var paxRow=doc.createElement('tr');
    paxRow.innerHTML='<td><div style="background:#fff;border:1px solid #e0e0e0;border-radius:4px;padding:12px 16px;margin:8px 0"><strong style="color:#005561;font-size:11px;display:block;margin-bottom:6px">✈️ PASSENGER NAME AS PER PHOTO ID / PASSPORT:</strong><span style="font-size:11px;line-height:1.6">'+paxNameCached+'</span></div></td>';
    if(bodyEl)bodyEl.parentNode.insertBefore(paxRow,bodyEl);
  }

  // 12. Additional information before disclaimer
  var disclaimer=doc.getElementById(pType+'-agency-disclaimer-message');
  var aiRow=doc.createElement('tr');
  aiRow.innerHTML='<td>'+(tripType==='domestic'?ADDITIONAL_INFO_DOMESTIC:ADDITIONAL_INFO)+'</td>';
  if(disclaimer){
    disclaimer.parentNode.insertBefore(aiRow,disclaimer);
  }else if(bodyEl&&bodyEl.parentNode){
    // No agency disclaimer in this Sabre profile: place the box after the itinerary instead
    bodyEl.parentNode.insertBefore(aiRow,bodyEl.nextSibling);
  }else{
    var aiDiv=doc.createElement('div');
    aiDiv.innerHTML=(tripType==='domestic'?ADDITIONAL_INFO_DOMESTIC:ADDITIONAL_INFO);
    doc.body.appendChild(aiDiv);
  }

  // 13. Transform fare rules
  function chipHTML(text,bg,color,border){
    return'<span style="display:inline-block;background:'+bg+';color:'+color+';border-radius:3px;padding:1px 5px;font-size:9px;margin:1px 2px 1px 0;border:1px solid '+(border||'rgba(0,0,0,0.08)')+'">'+text+'</span>';
  }
  function sectionLabel(text){
    return'<span style="font-size:8.5px;font-weight:800;color:#888;text-transform:uppercase;letter-spacing:.4px;margin-right:3px;margin-left:6px">'+text+'</span>';
  }
  function reformatFareValue(val){
    if(!val)return'';
    val=val.trim();if(!val)return'';
    return val.split(';').map(function(p){
      p=p.trim();if(!p)return null;
      var hasNR=/non.?refundable|no refund/i.test(p);
      var m=p.match(/\(([^)]+)\)\s*([\d,.]+)\s*(AUD|USD|EUR|GBP|NZD)?/i);
      if(m){
        var label=m[2]+(m[3]?' '+m[3]:'')+' ('+m[1].trim()+')';
        if(hasNR)return chipHTML('<strong style="color:#b83f39">NON REFUNDABLE</strong> '+label,'#fbeae9','#333','#efc3c0');
        return chipHTML(label,'#f5f5f5','#555');
      }
      if(hasNR)return chipHTML('<strong style="color:#b83f39">NON REFUNDABLE</strong>','#fbeae9','#333','#efc3c0');
      return chipHTML(p,'#f5f5f5','#555');
    }).filter(Boolean).join('');
  }
  function reformatConditions(val){
    if(!val)return'';
    return val.split(';').map(function(p){
      p=p.trim();if(!p)return null;
      var isTTL=/ticketing time limit/i.test(p);
      return chipHTML(isTTL?'⏰ <strong>'+p+'</strong>':p,isTTL?'#fff8e1':'#e6f0f1',isTTL?'#7a5800':'#003f48',isTTL?'#ffe082':'#c3d9dc');
    }).filter(Boolean).join('');
  }

  doc.querySelectorAll('[id*="-fare-rules"]').forEach(function(el){
    if(!el.id.match(/^proposal-(enhanced|compact)-fare-rules$/))return;
    var inline='';

    var refundEl=el.querySelector('[id*="-penalties-refund-value"]');
    var refundVal=refundEl?refundEl.textContent.trim():'';
    if(refundVal)inline+=sectionLabel('Cancellation:')+reformatFareValue(refundVal);

    var exchEl=el.querySelector('[id*="-penalties-exchange-value"]');
    var exchVal=exchEl?exchEl.textContent.trim():'';
    if(exchVal)inline+=sectionLabel('Changes:')+reformatFareValue(exchVal);

    var condEl=el.querySelector('[id*="-flight-conditions-value"]');
    var condVal=condEl?condEl.textContent.trim():'';
    if(condVal)inline+=sectionLabel('Conditions:')+reformatConditions(condVal);

    if(!inline){el.style.display='none';return;}

    var exchNote=exchVal?'<div style="font-size:8.5px;color:#aaa;font-style:italic;margin-top:3px;padding-left:2px">Changes are subject to class availability and additional fare/tax difference applies.</div>':'';

    el.innerHTML='<tr><td style="padding:8px 16px;border-top:1px solid #ebebeb">'
      +'<div style="font-size:8.5px;font-weight:800;color:#bbb;text-transform:uppercase;letter-spacing:.5px;margin-bottom:3px">Fare Rules</div>'
      +'<div style="line-height:1.8">'+inline+'</div>'
      +exchNote
      +'</td></tr>';
  });

  // 13b. Aircraft/baggage - replace bold labels with icon inline format
  doc.querySelectorAll('[id*="-aircraft-label"]').forEach(function(label){
    var aircraftSpan=label.nextElementSibling;
    var td=label.closest('td');
    if(!td)return;
    var baggageLabel=td.querySelector('[id*="-baggage-label"]');
    var baggageSpan=baggageLabel?baggageLabel.nextElementSibling:null;
    var aircraftText=aircraftSpan?aircraftSpan.textContent.trim():'';
    var baggageText=baggageSpan?baggageSpan.textContent.trim():'';
    var parts=[];
    if(aircraftText)parts.push('✈ '+aircraftText);
    if(baggageText)parts.push('🧳 '+baggageText);
    if(!parts.length)return;
    var div=doc.createElement('div');
    div.style.cssText='font-size:10px;color:#888;font-style:italic;padding-top:4px;';
    div.textContent=parts.join(' · ');
    [label,aircraftSpan,baggageLabel,baggageSpan].forEach(function(el){
      if(el&&el.parentNode)el.parentNode.removeChild(el);
    });
    td.appendChild(div);
  });

  // 13c. Compact hotel rows - padding between each tr
  doc.querySelectorAll('[id*="-hotel-segment-"][id*="-content"] table table tr').forEach(function(tr){
    var td=tr.querySelector('td');
    if(!td)return;
    var s=td.getAttribute('style')||'';
    if(s.indexOf('padding-bottom')===-1)td.setAttribute('style',s+(s?';':'')+'padding-bottom:8px');
  });

  // 14c. Remove cellpadding="0" from all tables so inline padding survives Outlook
  doc.querySelectorAll('table[cellpadding="0"]').forEach(function(t){
    t.removeAttribute('cellpadding');
  });

  // 14. Outlook/email cleanup - remove role="presentation" and !important only
  doc.querySelectorAll('[role="presentation"]').forEach(function(el){el.removeAttribute('role');});
  doc.querySelectorAll('[style]').forEach(function(el){
    var s=el.getAttribute('style');
    s=s.replace(/([^:]+):\s*[^;]+\s*!important\s*;?/g,function(m,prop){
      if(/height/i.test(prop))return m;
      return m.replace(/\s*!important/,'');
    });
    el.setAttribute('style',s);
  });

  // 14b. Apply padding inline directly to elements (survives Outlook stripping stylesheets)
  var paddingMap=[
    ['.proposal-enhanced-padding','padding-top:8px;padding-right:16px;padding-bottom:8px'],
    ['.proposal-enhanced-padding-left-48px','padding-left:48px'],
    ['.proposal-enhanced-product-details-left-row','padding-top:8px;padding-bottom:8px'],
    ['.proposal-enhanced-product-details-left-bottom-row','padding-bottom:8px;padding-right:16px;padding-left:48px'],
    ['.proposal-enhanced-segment-header','padding:12px 16px'],
    ['.proposal-enhanced-segment-header-small','padding:12px 16px'],
    ['.proposal-enhanced-rate-breakdown','padding:8px 48px'],
    ['.proposal-enhanced-policy','padding:8px 16px 8px 48px'],
    ['.proposal-enhanced-agency-message-info','padding:8px 8px 8px 0'],
    ['.proposal-enhanced-agency-disclaimer-message-info','padding:0 16px 8px 16px'],
    ['.proposal-enhanced-main-header-padding','padding-left:16px'],
    ['.proposal-enhanced-fare-rules-table','padding:0 16px 8px 48px'],
    ['.proposal-compact-product-details','padding:8px 16px'],
    ['.proposal-compact-segment-header','padding:8px 16px'],
    ['.proposal-compact-fare-rules-table','padding:0 16px 8px 16px'],
    ['.proposal-enhanced-layover-clock-icon','padding:8px 12px 8px 20px'],
    ['.proposal-enhanced-air-segment-icon','padding:8px 8px 8px 16px'],
    ['.proposal-enhanced-segment-icon','padding:10px 8px 8px 16px'],
  ];
  paddingMap.forEach(function(pair){
    try{
      doc.querySelectorAll(pair[0]).forEach(function(el){
        var existing=el.getAttribute('style')||'';
        // Only add if not already inlined
        el.setAttribute('style',existing+(existing&&!existing.endsWith(';')?';':'')+pair[1]+';');
      });
    }catch(e){}
  });

  // 15. Print CSS
  var ps=doc.createElement('style');
  ps.textContent='@media print{body{margin:0}@page{margin:1cm}.proposal-enhanced-page-break,.proposal-compact-page-break{page-break-inside:avoid}}';
  doc.head.appendChild(ps);
}

function serializeDoc(doc){
  // Serialize just the body innerHTML for cleaner email pasting
  return doc.body.innerHTML;
}

// ── Styles ────────────────────────────────────────────────────────────────────
function injectStyles(){
  if(_pd.getElementById('ctTidyPanelStyle'))return;
  var ts=_pd.createElement('style');ts.id='ctTidyPanelStyle';
  ts.textContent=
    '.ct-tidy-btn{background-color:#005561!important;color:#fff!important;}'
    +'#ctTidyPanel{'
    +'position:absolute;right:0;bottom:56px;'
    +'width:440px;'
    +'background:#fff;border-top:2px solid #005561;border-left:1px solid #c3d9dc;'
    +'box-shadow:-4px -4px 16px rgba(0,0,0,.1);'
    +'font-family:Aptos,Arial,sans-serif;font-size:11px;z-index:9999;}'
    +'#ctTidyHeader{'
    +'display:flex;align-items:center;justify-content:space-between;'
    +'background:linear-gradient(135deg,#005561,#0b6f7c);'
    +'padding:6px 10px;cursor:pointer;}'
    +'#ctTidyHeader .ct-htitle{color:#fff;font-size:10px;font-weight:800;letter-spacing:.5px;text-transform:uppercase;}'
    +'#ctTidyHeader .ct-hbtns{display:flex;gap:6px;align-items:center;}'
    +'#ctTidyHeader button{background:rgba(255,255,255,.2);border:none;color:#fff;border-radius:4px;padding:2px 7px;font-size:10px;cursor:pointer;font-family:inherit;}'
    +'#ctTidyHeader button:hover{background:rgba(255,255,255,.35);}'
    +'#ctTidyBody{display:block;}'
    +'#ctTidyBody.ct-collapsed{display:none;}'
    // Mode tabs
    +'#ctTidyTabs{display:flex;border-bottom:1px solid #c3d9dc;}'
    +'#ctTidyTabs .ct-tab{flex:1;padding:5px;font-size:9.5px;font-weight:700;text-align:center;cursor:pointer;color:#999;border:none;background:none;font-family:inherit;}'
    +'#ctTidyTabs .ct-tab.active{color:#005561;border-bottom:2px solid #005561;}'
    // Options area
    +'#ctTidyOpts{max-height:230px;overflow-y:auto;padding:6px 10px;}'
    +'#ctTidyPanel .ct-or{display:flex;align-items:center;gap:4px;padding:3px 0;border-bottom:1px solid #e3eeef;flex-wrap:nowrap;}'
    +'#ctTidyPanel .ct-or:last-child{border-bottom:none;}'
    +'#ctTidyPanel .ct-or input[type=checkbox]{accent-color:#005561;width:12px;height:12px;flex-shrink:0;cursor:pointer;}'
    +'#ctTidyPanel .ct-ol-input{flex:1;font-weight:600;color:#333;font-size:10px;border:1px solid #eee;border-radius:3px;padding:2px 4px;font-family:inherit;background:#fafafa;min-width:0;}'
    +'#ctTidyPanel .ct-ol-input:focus{border-color:#005561;outline:none;background:#fff;}'
    +'#ctTidyPanel .ct-pi{border:1px solid #ddd;border-radius:4px;padding:2px 5px;font-size:10px;width:68px;text-align:right;font-family:Arial,sans-serif;}'
    +'#ctTidyPanel .ct-pi:focus{border-color:#005561;outline:none;}'
    +'#ctTidyPanel .ct-ml{font-size:9px;color:#bbb;white-space:nowrap;}'
    +'#ctTidyPanel .ct-mi{border:1px solid #e0d2b8;border-radius:4px;padding:2px 5px;font-size:10px;width:45px;text-align:right;font-family:Arial,sans-serif;background:#faf6ef;}'
    +'#ctTidyPanel .ct-mi:focus{border-color:#005561;outline:none;}'
    +'#ctTidyPanel .ct-hp{width:16px;height:16px;cursor:pointer;accent-color:#005561;flex-shrink:0;}'
    +'#ctTidyPanel .ct-hpl{font-size:8px;color:#bbb;white-space:nowrap;}'
    // Merch-all row
    +'#ctMerchAll{display:flex;align-items:center;gap:6px;padding:5px 10px;border-top:1px solid #c3d9dc;background:#faf6ef;}'
    +'#ctMerchAll label{font-size:9px;color:#999;flex:1;}'
    +'#ctMerchAll input{border:1px solid #e0d2b8;border-radius:4px;padding:2px 5px;font-size:10px;width:50px;text-align:right;font-family:Arial,sans-serif;}'
    // Package mode
    +'#ctPkgArea{padding:6px 10px;}'
    +'#ctPkgArea .ct-pkg-row{display:flex;align-items:center;gap:6px;padding:3px 0;border-bottom:1px solid #e3eeef;}'
    +'#ctPkgArea .ct-pkg-row:last-of-type{border-bottom:none;}'
    +'#ctPkgArea .ct-pkg-row input[type=checkbox]{accent-color:#005561;width:12px;height:12px;flex-shrink:0;}'
    +'#ctPkgArea .ct-pkg-label{flex:1;font-size:10px;color:#333;font-weight:600;}'
    +'#ctPkgArea .ct-pkg-inputs{padding:6px 0;border-top:1px solid #c3d9dc;}'
    +'#ctPkgArea .ct-pkg-inputs input[type=text]{border:1px solid #ddd;border-radius:4px;padding:3px 6px;font-size:10px;font-family:Arial,sans-serif;width:100%;box-sizing:border-box;margin-bottom:4px;}'
    +'#ctPkgArea .ct-pkg-inputs input[type=text]:focus{border-color:#005561;outline:none;}'
    +'#ctPkgArea .ct-pkg-note{font-size:9px;color:#999;font-style:italic;}'
    // Footer
    +'#ctTidyTripType{display:flex;gap:12px;padding:5px 10px;border-top:1px solid #c3d9dc;background:#faf6ef;}'
    +'.ct-tt-opt{font-size:9.5px;color:#666;display:flex;align-items:center;gap:4px;cursor:pointer;}'
    +'.ct-tt-opt input{accent-color:#005561;width:11px;height:11px;}'
    +'#ctTidyFooter{display:flex;gap:6px;padding:7px 10px;border-top:1px solid #c3d9dc;}'
    +'#ctTidyPanel .ct-ab{flex:1;padding:6px;border:none;border-radius:5px;font-size:10.5px;font-weight:700;cursor:pointer;font-family:Aptos,Arial,sans-serif;}'
    +'#ctTidyPanel .ct-cb{background:#005561;color:#fff;}'
    +'#ctTidyPanel .ct-cb:hover{background:#003f48;}'
    +'#ctTidyPanel .ct-cp{background:#DB504A;color:#fff;}'
    +'#ctTidyPanel .ct-cp:hover{background:#b83f39;}'
    +'#ctTidyPanel .ct-cp:disabled{background:#e8dcc6;color:#999;cursor:default;}'
    ;
  _pd.head.appendChild(ts);
}

// ── Inject TIDY button ────────────────────────────────────────────────────────
function injectTidyButton(){
  var modal=_pd.querySelector('.trip-proposal-share-modal');
  if(!modal||_pd.getElementById('ctTidyButton'))return;
  var actionButtons=modal.querySelector('.modal-footer .action-buttons');
  if(!actionButtons)return;
  var buttons=actionButtons.querySelectorAll('button');
  if(buttons.length<2)return;
  injectStyles();
  var wrap=_pd.createElement('div');
  wrap.className='scope-wrapper sabre-ngv-themes-components-form';
  wrap.id='ctTidyButton';
  wrap.innerHTML='<button class="force-inline-block-wrapper button regular primary ct-tidy-btn" type="button">TIDY</button>';
  actionButtons.insertBefore(wrap,buttons[1].parentElement);
  wrap.querySelector('button').addEventListener('click',showPanel);
}

var _opts=[];
var _origSrcdoc=null; // Sabre's untouched proposal
var _lastOut=null;    // what TIDY last put in the preview
function getOriginalSrcdoc(){
  var cur=getSrcdoc();
  if(!cur)return _origSrcdoc;
  if(!_origSrcdoc||cur!==_lastOut)_origSrcdoc=cur; // Sabre has produced a fresh proposal
  return _origSrcdoc;
}
var _collapsed=false;
var _mode='normal'; // 'normal' or 'package'
var _tripType='international';

function showPanel(){
  injectStyles();
  if(_pd.getElementById('ctTidyPanel')){toggleCollapse();return;}
  var srcdoc=getOriginalSrcdoc();
  if(!srcdoc){alert('Could not find proposal. Click Share first.');return;}
  var doc=parseSrcdoc(srcdoc);
  var pType=getProposalType(doc);
  _opts=findOptions(doc,pType);
  if(!_opts.length){alert('No options found in proposal.');return;}
  _collapsed=false;_mode='normal';_tripType='international';

  var modal=_pd.querySelector('.trip-proposal-share-modal .modal-content');
  if(!modal)return;
  modal.style.position='relative';

  var panel=_pd.createElement('div');
  panel.id='ctTidyPanel';
  panel.innerHTML=
    '<div id="ctTidyHeader">'
      +'<span class="ct-htitle">⚙ TIDY · TABLE VERSION</span>'
      +'<div class="ct-hbtns">'
        +'<button id="ctTogglePanel">▼</button>'
        +'<button id="ctClosePanel">✕</button>'
      +'</div>'
    +'</div>'
    +'<div id="ctTidyBody">'
      +'<div id="ctTidyTabs">'
        +'<button class="ct-tab active" id="ctTabNormal">Normal</button>'
        +'<button class="ct-tab" id="ctTabPkg">Package</button>'
      +'</div>'
      +'<div id="ctNormalMode">'
        +'<div id="ctTidyOpts">'+buildNormalRows()+'</div>'
        +'<div id="ctMerchAll">'
          +'<label>All flights merch +$:</label>'
          +'<input type="text" id="ctMerchAllInput" placeholder="0.00">'
        +'</div>'
      +'</div>'
      +'<div id="ctPkgMode" style="display:none">'
        +'<div id="ctPkgArea">'+buildPkgRows()+'</div>'
      +'</div>'
      +'<div id="ctTidyTripType">'
        +'<label class="ct-tt-opt"><input type="radio" name="ctTripType" value="international" checked> 🌏 International</label>'
        +'<label class="ct-tt-opt"><input type="radio" name="ctTripType" value="domestic"> 🏠 Domestic</label>'
      +'</div>'
      +'<div id="ctTidyFooter">'
        +'<button class="ct-ab ct-cb" id="ctDoCopy">✔ Apply</button>'
        +'<button class="ct-ab ct-cp" id="ctDoClip" disabled title="Copies the preview exactly as shown, flight order included">📋 Copy</button>'
      +'</div>'
    +'</div>';

  modal.appendChild(panel);

  // Header events
  _pd.getElementById('ctTidyHeader').addEventListener('click',function(e){if(e.target.tagName!=='BUTTON')toggleCollapse();});
  _pd.getElementById('ctTogglePanel').addEventListener('click',toggleCollapse);
  _pd.getElementById('ctClosePanel').addEventListener('click',function(){panel.remove();});
  _pd.getElementById('ctDoCopy').addEventListener('click',function(){runTidy('copy');});
  _pd.getElementById('ctDoClip').addEventListener('click',copyPreview);
  panel.querySelectorAll('input[name="ctTripType"]').forEach(function(r){
    r.addEventListener('change',function(){_tripType=this.value;});
  });

  // Tab switching
  _pd.getElementById('ctTabNormal').addEventListener('click',function(){
    _mode='normal';
    this.classList.add('active');_pd.getElementById('ctTabPkg').classList.remove('active');
    _pd.getElementById('ctNormalMode').style.display='';
    _pd.getElementById('ctPkgMode').style.display='none';
  });
  _pd.getElementById('ctTabPkg').addEventListener('click',function(){
    _mode='package';
    this.classList.add('active');_pd.getElementById('ctTabNormal').classList.remove('active');
    _pd.getElementById('ctNormalMode').style.display='none';
    _pd.getElementById('ctPkgMode').style.display='';
  });

  // Merch inputs
  panel.querySelectorAll('.ct-mi').forEach(function(mi){
    mi.addEventListener('input',function(){
      var key=mi.dataset.mf;
      var pi=panel.querySelector('.ct-pi[data-pf="'+key+'"]');
      if(!pi)return;
      pi.value=(parseFloat(pi.dataset.base)||0)+(parseFloat(mi.value)||0);
      pi.value=parseFloat(pi.value).toFixed(2);
    });
  });

  // Wire package mode live total
  function updatePkgTotal(){
    var total=0;
    panel.querySelectorAll('.ct-pkg-ck:checked').forEach(function(cb){
      var key=cb.dataset.key;
      var pi=panel.querySelector('.ct-pkg-pi[data-pf="'+key+'"]');
      var mi=panel.querySelector('.ct-pkg-mi[data-mf="'+key+'"]');
      total+=pi?parseFloat(pi.value)||0:parseFloat(cb.dataset.base)||0;
    });
    var pkgMerch=parseFloat((_pd.getElementById('ctPkgMerch')||{}).value)||0;
    total+=pkgMerch;
    var totalEl=_pd.getElementById('ctPkgTotal');
    if(totalEl)totalEl.textContent=total>0?'AUD '+total.toFixed(2):'—';
  }
  panel.addEventListener('change',function(e){
    if(e.target.classList.contains('ct-pkg-ck')||e.target.classList.contains('ct-pkg-hide'))updatePkgTotal();
  });
  panel.addEventListener('input',function(e){
    if(e.target.classList.contains('ct-pkg-pi')||e.target.classList.contains('ct-pkg-mi')||e.target.id==='ctPkgMerch')updatePkgTotal();
  });

  // Wire pkg-mi to update pkg-pi live
  panel.querySelectorAll('.ct-pkg-mi').forEach(function(mi){
    mi.addEventListener('input',function(){
      var key=mi.dataset.mf;
      var pi=panel.querySelector('.ct-pkg-pi[data-pf="'+key+'"]');
      if(!pi)return;
      pi.value=((parseFloat(pi.dataset.base)||0)+(parseFloat(mi.value)||0)).toFixed(2);
    });
  });

  // Mark-up for all flights: updates every flight's +$ and price as you type
  _pd.getElementById('ctMerchAllInput').addEventListener('input',function(){
    var val=parseFloat(_pd.getElementById('ctMerchAllInput').value)||0;
    panel.querySelectorAll('.ct-mi').forEach(function(mi){
      if(mi.dataset.mf&&mi.dataset.mf.indexOf('air')!==-1){
        mi.value=val.toFixed(2);
        var pi=panel.querySelector('.ct-pi[data-pf="'+mi.dataset.mf+'"]');
        if(pi)pi.value=((parseFloat(pi.dataset.base)||0)+val).toFixed(2);
      }
    });
  });
}

function buildNormalRows(){
  return _opts.map(function(o){
    var isAir=o.type==='air';
    return '<div class="ct-or">'
      +'<input type="checkbox" checked class="ct-ck" data-key="'+o.key+'" id="ctck'+o.key+'">'
      +'<input class="ct-ol-input" type="text" value="'+o.label+'" data-lf="'+o.key+'" title="Edit label">'
      +(o.price
        ?'<input class="ct-pi" type="text" value="'+o.price+'" data-pf="'+o.key+'" data-base="'+o.price+'" placeholder="Price">'
         +(isAir?'<span class="ct-ml">+$</span><input class="ct-mi" type="text" value="" data-mf="'+o.key+'" placeholder="0">':'')
         +'<input type="checkbox" class="ct-hp" title="Hide price" data-hpf="'+o.key+'">'
         +'<span class="ct-hpl">hide</span>'
         +(isAir?'<input type="checkbox" class="ct-chg" title="Change option" data-cgf="'+o.key+'">'
           +'<span class="ct-hpl">chg</span>'
           +'<input type="checkbox" class="ct-alt" title="Alternative option" data-alf="'+o.key+'">'
           +'<span class="ct-hpl">alt</span>':'')
        :'')
      +'</div>';
  }).join('');
}

function buildPkgRows(){
  var flightOpts=_opts.filter(function(o){return o.type==='air';});
  if(!flightOpts.length)return'<div style="font-size:10px;color:#999;padding:8px 0">No flight options found.</div>';
  var rows=flightOpts.map(function(o){
    return'<div class="ct-pkg-row">'
      +'<input type="checkbox" class="ct-pkg-ck" data-key="'+o.key+'" data-base="'+o.price+'" id="ctpkg'+o.key+'">'
      +'<input class="ct-ol-input ct-pkg-lbl" type="text" value="'+o.label+'" data-lf="'+o.key+'" title="Edit label" style="flex:1;min-width:0;">'
      +(o.price
        ?'<input type="text" class="ct-pkg-pi" data-pf="'+o.key+'" data-base="'+o.price+'" value="'+o.price+'" style="width:60px;font-size:10px;border:1px solid #ddd;border-radius:3px;padding:2px 4px;text-align:right;font-family:Arial">'
         +'<span style="font-size:9px;color:#bbb;margin:0 1px">+$</span>'
         +'<input type="text" class="ct-pkg-mi" data-mf="'+o.key+'" value="" placeholder="0" style="width:36px;font-size:10px;border:1px solid #e0d2b8;border-radius:3px;padding:2px 4px;text-align:right;font-family:Arial;background:#faf6ef">'
        :'')
      +'<input type="checkbox" class="ct-pkg-alt" data-af="'+o.key+'" title="Alternative option" style="accent-color:#005561;width:11px;height:11px;flex-shrink:0;">'
      +'<span style="font-size:8px;color:#bbb;white-space:nowrap">alt</span>'
      +'<input type="checkbox" class="ct-pkg-hide" data-hf="'+o.key+'" title="Hide from output" style="accent-color:#888;width:11px;height:11px;flex-shrink:0;">'
      +'<span style="font-size:8px;color:#bbb;white-space:nowrap">hide</span>'
      +'</div>';
  }).join('');
  rows+='<div class="ct-pkg-inputs">'
    +'<div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">'
      +'<label style="font-size:9px;color:#999;flex:1">Package label:</label>'
      +'<input type="text" id="ctPkgLabel" placeholder="e.g. Flight Package" style="flex:2">'
    +'</div>'
    +'<div style="display:flex;align-items:center;gap:6px;margin-bottom:4px">'
      +'<label style="font-size:9px;color:#999;flex:1">Package merch +$:</label>'
      +'<input type="text" id="ctPkgMerch" placeholder="0.00" style="flex:2">'
    +'</div>'
    +'<div style="display:flex;align-items:center;justify-content:space-between;padding-top:4px;border-top:1px solid #c3d9dc">'
      +'<span style="font-size:9px;color:#666;font-weight:700">Package total:</span>'
      +'<span id="ctPkgTotal" style="font-size:11px;font-weight:800;color:#005561">—</span>'
    +'</div>'
    +'<label style="display:flex;align-items:center;gap:4px;font-size:9.5px;color:#666;padding:4px 0 2px;cursor:pointer" title="Show the package flights in the order they depart"><input type="checkbox" id="ctSortChrono" checked style="accent-color:#005561;width:11px;height:11px;margin:0"> 🕒 Sort package flights by date</label>'
    +'<div class="ct-pkg-note">checked = in package &middot; unchecked = standalone &middot; hide = omitted</div>'
    +'</div>';
  return rows;
}

// Copy the preview exactly as shown. Sabre's own Copy button rebuilds the proposal and
// puts package flights back under their original tickets, so this copies what you see.
function copyPreview(){
  var btn=_pd.getElementById('ctDoClip');
  function done(ok){
    if(!btn)return;
    btn.textContent=ok?'✓ Copied - paste into your email':'Copy failed - use Sabre\'s Copy';
    setTimeout(function(){btn.textContent='📋 Copy';},5000);
  }
  var iframe=getIframe();
  var idoc=null;
  try{idoc=iframe&&(iframe.contentDocument||iframe.contentWindow.document);}catch(e){}
  if(!idoc||!idoc.body){done(false);return;}
  // 1. Select everything in the preview and copy it (keeps the look of the preview)
  var ok=false;
  try{
    var win=iframe.contentWindow,sel=win.getSelection(),range=idoc.createRange();
    range.selectNodeContents(idoc.body);
    sel.removeAllRanges();sel.addRange(range);
    ok=idoc.execCommand('copy');
    sel.removeAllRanges();
  }catch(e){ok=false;}
  if(ok){done(true);return;}
  // 2. Fallback: put the preview's HTML on the clipboard directly
  try{
    var html='<!DOCTYPE html>'+idoc.documentElement.outerHTML;
    var text=idoc.body.innerText||idoc.body.textContent||'';
    var CI=window.ClipboardItem||(window.parent&&window.parent.ClipboardItem);
    var nav=(window.parent&&window.parent.navigator)||navigator;
    if(CI&&nav.clipboard&&nav.clipboard.write){
      nav.clipboard.write([new CI({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([text],{type:'text/plain'})})])
        .then(function(){done(true);},function(){done(false);});
      return;
    }
  }catch(e){}
  done(false);
}

function toggleCollapse(){
  _collapsed=!_collapsed;
  var body=_pd.getElementById('ctTidyBody');
  var btn=_pd.getElementById('ctTogglePanel');
  if(body)body.classList.toggle('ct-collapsed',_collapsed);
  if(btn)btn.textContent=_collapsed?'▲':'▼';
}

// ── Chronological flight order (1MTG) ────────────────────────────────────────
var MONTHS={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
var MON_RE='(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\\.?';

// Turn text like "Sep 12, 14:10" or "12 Sep 14:10" into a timestamp. Sabre leaves out the year,
// so a date more than a couple of days in the past is treated as next year.
function parseWhen(text){
  if(!text)return null;
  text=text.replace(/ /g,' ');
  var mon,day,rest;
  var m=text.match(new RegExp('\\b'+MON_RE+'\\s*(\\d{1,2})\\b','i'));
  if(m){mon=MONTHS[m[1].slice(0,3).toLowerCase()];day=+m[2];rest=text.slice(m.index+m[0].length);}
  else{
    m=text.match(new RegExp('\\b(\\d{1,2})\\s*'+MON_RE,'i'));
    if(!m)return null;
    day=+m[1];mon=MONTHS[m[2].slice(0,3).toLowerCase()];rest=text.slice(m.index+m[0].length);
  }
  var t=rest.match(/(\d{1,2}):(\d{2})/);
  var now=new Date();
  var cutoff=new Date(now.getFullYear(),now.getMonth(),now.getDate()-2).getTime();
  var d=new Date(now.getFullYear(),mon,day,t?+t[1]:0,t?+t[2]:0);
  if(d.getTime()<cutoff)d.setFullYear(d.getFullYear()+1);
  return d.getTime();
}

// The row of an option table that holds a given element (one row per flight segment)
function topRow(el,optTable){
  var n=el;
  while(n&&n!==optTable){
    if(n.tagName==='TR'){
      var p=n.parentNode;
      if(p&&p.tagName!=='TABLE')p=p.parentNode;
      if(p===optTable)return n;
    }
    n=n.parentNode;
  }
  return null;
}

// Each flight segment in an option, with its departure time. Returns null if the layout
// isn't one we recognise, so the tool leaves Sabre's order alone rather than guess.
function getSegments(optTable,pType){
  var bySeg={},order=[];
  var header=optTable.querySelector('[id$="-air-header"]');
  var nodes=optTable.querySelectorAll('[id*="-air-segment-"]');
  for(var i=0;i<nodes.length;i++){
    // key by ticket + segment: after a package merge, segments from several tickets share one table
    var sm=(nodes[i].id||'').match(/-(\d+)-air-segment-(\d+)-/);
    if(!sm)continue;
    var sk=sm[1]+'-'+sm[2];
    if(bySeg[sk])continue;
    var row=topRow(nodes[i],optTable);
    if(!row||(header&&row.contains(header)))return null;
    bySeg[sk]=row;order.push(sk);
  }
  var rows=[],segs=[];
  for(var j=0;j<order.length;j++){
    var r=bySeg[order[j]];
    if(rows.indexOf(r)!==-1)return null; // two segments share a row: unknown layout
    rows.push(r);
    var dep=r.querySelector('[id$="-departure-data"]');
    segs.push({row:r,when:parseWhen(dep?dep.textContent:r.textContent)});
  }
  return segs;
}

function airOptionTables(doc){
  var out=[];
  doc.querySelectorAll('table[id]').forEach(function(t){
    var m=(t.id||'').match(/^proposal-(?:enhanced|compact)-(\d+)-air-option$/);
    if(m)out.push({key:m[1]+'-air',table:t});
  });
  return out;
}

function isShown(t){return t.style.display!=='none';}

function hideOptionTable(t){
  t.style.display='none';
  var next=t.nextSibling;
  while(next&&next.nodeType===3)next=next.nextSibling;
  if(next&&next.getAttribute&&next.getAttribute('role')==='none')next.style.display='none';
}

// Package: move every packaged flight under the package heading, in date order.
// Then: put the flight blocks themselves in date order (by each block's first flight).
// Returns {names:{key:'Flight 1',...}, leadKey:...} for renaming the headings.
function arrangeFlights(doc,pType,packageData,doSort){
  var all=airOptionTables(doc);
  var byKey={};all.forEach(function(o){byKey[o.key]=o.table;});
  var leadKey=null;

  if(packageData&&packageData.keys.length){
    var keys=packageData.keys.filter(function(k){return byKey[k]&&isShown(byKey[k]);});
    if(keys.length){
      leadKey=keys[0];
      var lead=byKey[leadKey];
      var segLists=keys.map(function(k){return getSegments(byKey[k],pType);});
      var ok=segLists.every(function(s){return s&&s.length;});
      if(ok&&keys.length>1){
        var merged=[];
        segLists.forEach(function(s,i){s.forEach(function(seg,j){merged.push({row:seg.row,when:seg.when,i:i,j:j});});});
        if(doSort){
          merged.sort(function(a,b){
            var aw=a.when==null?Infinity:a.when,bw=b.when==null?Infinity:b.when;
            if(aw!==bw)return aw-bw;
            return a.i!==b.i?a.i-b.i:a.j-b.j;
          });
        }
        var firstRow=segLists[0][0].row;
        var anchor=doc.createComment('flights');
        firstRow.parentNode.insertBefore(anchor,firstRow);
        merged.forEach(function(seg){anchor.parentNode.insertBefore(seg.row,anchor);});
        anchor.parentNode.removeChild(anchor);
        // Other packaged tickets are now empty (apart from their hidden heading): hide them
        keys.slice(1).forEach(function(k){
          var t=byKey[k];
          var hdr=t.querySelector('[id$="-air-header"]');
          var leftover=t.textContent.replace(/\s+/g,'');
          var hdrText=hdr?hdr.textContent.replace(/\s+/g,''):'';
          if(leftover.length<=hdrText.length)hideOptionTable(t);
        });
        // Date range under the package heading covers the whole trip
        var tokens=[];
        keys.forEach(function(k){
          var dr=doc.getElementById(pType+'-'+k.split('-')[0]+'-air-date-range');
          if(!dr)return;
          dr.textContent.split(/\s+-\s+/).forEach(function(tok){
            tok=tok.replace(/\s+/g,' ').trim();
            var w=parseWhen(tok);if(tok&&w!=null)tokens.push({t:tok,w:w});
          });
        });
        var leadDr=doc.getElementById(pType+'-'+leadKey.split('-')[0]+'-air-date-range');
        if(leadDr&&tokens.length){
          tokens.sort(function(a,b){return a.w-b.w;});
          var txt=tokens[0].t+(tokens.length>1&&tokens[tokens.length-1].w!==tokens[0].w?' - '+tokens[tokens.length-1].t:'');
          var span=leadDr.querySelector('span');
          (span||leadDr).textContent=txt;
        }
      }
    }
  }

  // Order the visible flight blocks by their first departure
  var visible=all.filter(function(o){return isShown(o.table);});
  if(doSort&&visible.length>1){
    var info=visible.map(function(o,i){
      var segs=getSegments(o.table,pType);
      var first=Infinity;
      (segs||[]).forEach(function(s){if(s.when!=null&&s.when<first)first=s.when;});
      return {o:o,first:first,i:i};
    });
    var sorted=info.slice().sort(function(a,b){return a.first!==b.first?a.first-b.first:a.i-b.i;});
    var slots=visible.map(function(o){
      var c=doc.createComment('slot');o.table.parentNode.insertBefore(c,o.table);return c;
    });
    sorted.forEach(function(s,i){slots[i].parentNode.insertBefore(s.o.table,slots[i]);});
    slots.forEach(function(c){c.parentNode.removeChild(c);});
    visible=sorted.map(function(s){return s.o;});
  }

  // Number the flight headings in the order they now appear
  var names={},n=0;
  visible.forEach(function(o){if(o.key===leadKey)return;n++;names[o.key]='Flight '+n;});
  return {names:names,leadKey:leadKey};
}

// ── Flight table layout (1MTG) ───────────────────────────────────────────────
// Reads each flight from Sabre's original proposal (before TIDY's other changes)
// and shows the flights of each ticket or package as one email-friendly table.
var WEEKDAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var MONTH_NAMES=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function cleanText(t){return (t||'').replace(/ /g,' ').replace(/[⋅•]/g,' ').replace(/\s+/g,' ').trim();}

// "MEL Melbourne Sep 12, 14:10 Terminal 4" -> {code,city,when,time,extra}
function readPoint(el){
  if(!el)return null;
  var code=el.querySelector('strong');
  var full=cleanText(el.textContent);
  var codeTxt=code?cleanText(code.textContent):'';
  var rest=codeTxt&&full.indexOf(codeTxt)===0?full.slice(codeTxt.length).trim():full;
  var dm=rest.match(new RegExp('\\b'+MON_RE+'\\s*\\d{1,2}\\b|\\b\\d{1,2}\\s*'+MON_RE,'i'));
  var city=dm?rest.slice(0,dm.index).replace(/[,\s]+$/,''):rest;
  var after=dm?rest.slice(dm.index+dm[0].length):'';
  var tm=after.match(/(\d{1,2}:\d{2})/);
  var extra=tm?after.slice(after.indexOf(tm[1])+tm[1].length).replace(/^[,\s]+/,'').trim():'';
  return {code:codeTxt,city:city,date:dm?parseWhen(dm[0]):null,time:tm?tm[1]:'',extra:extra};
}

function readFlight(orig,prefix){
  var g=function(s){return orig.getElementById(prefix+s);};
  var dep=readPoint(g('-departure-data')),arr=readPoint(g('-arrival-data'));
  if(!dep||!arr||!dep.code||!arr.code)return null;
  var air=g('-airline-data');
  var airline=air?cleanText(air.textContent):'';
  var stops=g('-hidden-stops');
  var days=0;
  if(dep.date!=null&&arr.date!=null){
    days=Math.round((arr.date-dep.date)/86400000);
    if(Math.abs(days)>3)days=0;
  }
  return {
    airline:airline,
    stops:stops?cleanText(stops.textContent).replace(/(\d+)\s*Stop\(s\)/i,function(m,n){return n+(n==='1'?' stop':' stops');}):'',
    cabin:g('-cabin-class')?cleanText(g('-cabin-class').textContent):'',
    bags:g('-baggage')?cleanText(g('-baggage').textContent):'',
    dep:dep,arr:arr,days:days
  };
}

function fmtDate(ts){
  if(ts==null)return'';
  var d=new Date(ts);
  return WEEKDAYS[d.getDay()]+' '+d.getDate()+' '+MONTH_NAMES[d.getMonth()];
}

var TD='padding:7px 8px;font-family:Arial,sans-serif;font-size:12px;color:#222;vertical-align:top;';
var SUB='display:block;color:#777;font-size:11px;';
function flightRowHTML(f,shade){
  var e=escHtml;
  function place(p){return '<strong>'+e(p.code)+'</strong>'+(p.city||p.extra?'<span style="'+SUB+'">'+e(p.city)+(p.extra?' '+e(p.extra):'')+'</span>':'');}
  var plus=f.days?' <span style="color:#DB504A;font-size:11px;font-weight:bold">'+(f.days>0?'+':'')+f.days+'</span>':'';
  var bg=shade?' bgcolor="#faf6ef" style="background:#faf6ef"':'';
  return '<tr'+bg+'>'
    +'<td style="'+TD+'white-space:nowrap">'+e(fmtDate(f.dep.date))+'</td>'
    +'<td style="'+TD+'">'+e(f.airline)+(f.stops?'<span style="'+SUB+'">'+e(f.stops)+'</span>':'')+'</td>'
    +'<td style="'+TD+'">'+place(f.dep)+'</td>'
    +'<td style="'+TD+'">'+place(f.arr)+'</td>'
    +'<td style="'+TD+'white-space:nowrap">'+e(f.dep.time)+'</td>'
    +'<td style="'+TD+'white-space:nowrap">'+e(f.arr.time)+plus+'</td>'
    +'<td style="'+TD+'">'+e(f.cabin)+(f.bags?'<span style="'+SUB+'">'+e(f.bags)+'</span>':'')+'</td>'
    +'</tr>';
}
function escHtml(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

// Swap Sabre's flight rows for one table per visible ticket/package.
// priceBelow(key): true to move that ticket's price under its table (Normal mode).
function buildFlightTables(doc,orig,pType,priceBelow){
  airOptionTables(doc).forEach(function(o){
    if(!isShown(o.table))return;
    var segs=getSegments(o.table,pType);
    if(!segs||!segs.length)return;
    var flights=[];
    for(var i=0;i<segs.length;i++){
      var ids=[];
      segs[i].row.querySelectorAll('[id$="-departure-data"]').forEach(function(el){ids.push(el.id.replace(/-departure-data$/,''));});
      if(!ids.length)return; // unrecognised layout: leave Sabre's
      for(var j=0;j<ids.length;j++){
        var f=readFlight(orig,ids[j]);
        if(!f)return;
        flights.push(f);
      }
    }
    var head='<tr bgcolor="#005561" style="background:#005561">'
      +[['Date',11],['Flight',19],['From',19],['To',19],['Departs',9],['Arrives',9],['Class / bags',14]].map(function(h){
        return '<th align="left" width="'+h[1]+'%" style="width:'+h[1]+'%;padding:7px 8px;font-family:Arial,sans-serif;font-size:12px;font-weight:bold;color:#ffffff;text-align:left">'+h[0]+'</th>';
      }).join('')+'</tr>';
    var body=flights.map(function(f,k){return flightRowHTML(f,k%2===1);}).join('');
    var row=doc.createElement('tr');
    row.innerHTML='<td style="padding:0"><table width="100%" border="0" cellspacing="0" cellpadding="0" style="border-collapse:collapse;width:100%;table-layout:fixed">'
      +head+body+'</table></td>';
    var first=segs[0].row;
    first.parentNode.insertBefore(row,first);
    o.table.style.marginBottom='14px';
    segs.forEach(function(s){if(s.row.parentNode)s.row.parentNode.removeChild(s.row);});
    // Normal mode: the ticket's price sits under its flights
    if(priceBelow(o.key)){
      var num=o.key.split('-')[0];
      var priceEl=doc.getElementById(pType+'-'+num+'-air-total-price');
      if(priceEl&&priceEl.style.display!=='none'){
        var inner=row.querySelector('table');
        var pr=doc.createElement('tr');
        var td=doc.createElement('td');
        td.setAttribute('colspan','7');
        td.setAttribute('align','right');
        td.setAttribute('style','padding:8px;border-top:2px solid #005561;text-align:right;font-family:Arial,sans-serif;font-size:14px;font-weight:bold;color:#222');
        while(priceEl.firstChild)td.appendChild(priceEl.firstChild);
        td.querySelectorAll('[style*="float"]').forEach(function(x){x.style.cssFloat='none';});
        pr.appendChild(td);
        (inner.querySelector('tbody')||inner).appendChild(pr);
        priceEl.style.visibility='hidden';
      }
    }
  });
}

// ── Core ──────────────────────────────────────────────────────────────────────
function runTidy(mode){
  var srcdoc=getOriginalSrcdoc();
  if(!srcdoc){alert('Could not find proposal.');return;}
  var panel=_pd.getElementById('ctTidyPanel');

  var selectedKeys={};
  var priceOverrides={};
  var hidePriceKeys={};
  var labelOverrides={};
  var chgKeys={};
  var packageData=null;

  var altKeys={};
  if(_mode==='package'){
    var pkgChecked=[];
    var pkgHidden=[];
    panel.querySelectorAll('.ct-pkg-ck:checked').forEach(function(cb){pkgChecked.push(cb.dataset.key);});
    panel.querySelectorAll('.ct-pkg-hide:checked').forEach(function(cb){pkgHidden.push(cb.dataset.hf);});
    panel.querySelectorAll('.ct-pkg-alt:checked').forEach(function(cb){altKeys[cb.dataset.af]=true;});
    _opts.forEach(function(o){
      if(pkgHidden.indexOf(o.key)===-1)selectedKeys[o.key]=true;
    });
    var pkgLabel=(_pd.getElementById('ctPkgLabel').value.trim())||'Flight Package';
    var pkgMerch=parseFloat((_pd.getElementById('ctPkgMerch')||{}).value)||0;
    var pkgTotal=pkgMerch;
    pkgChecked.forEach(function(key){
      var pi=panel.querySelector('.ct-pkg-pi[data-pf="'+key+'"]');
      pkgTotal+=pi?parseFloat(pi.value)||0:0;
    });
    _opts.forEach(function(o){
      if(pkgChecked.indexOf(o.key)===-1&&pkgHidden.indexOf(o.key)===-1){
        var pi=panel.querySelector('.ct-pkg-pi[data-pf="'+o.key+'"]');
        if(pi)priceOverrides[o.key]=pi.value;
      }
    });
    panel.querySelectorAll('.ct-pkg-lbl').forEach(function(inp){
      var v=inp.value.trim();if(v)labelOverrides[inp.dataset.lf]=v;
    });
    if(pkgChecked.length){
      packageData={keys:pkgChecked,label:pkgLabel,price:pkgTotal.toFixed(2)};
    }
  }else{
    // Normal mode
    panel.querySelectorAll('.ct-ck').forEach(function(cb){
      if(cb.checked)selectedKeys[cb.dataset.key]=true;
    });
    if(!Object.keys(selectedKeys).length){alert('Please select at least one option.');return;}
    panel.querySelectorAll('.ct-pi').forEach(function(inp){
      var v=inp.value.trim();if(v)priceOverrides[inp.dataset.pf]=v;
    });
    panel.querySelectorAll('.ct-hp:checked').forEach(function(cb){
      hidePriceKeys[cb.dataset.hpf]=true;
    });
    panel.querySelectorAll('.ct-ol-input').forEach(function(inp){
      var v=inp.value.trim();if(v)labelOverrides[inp.dataset.lf]=v;
    });
    panel.querySelectorAll('.ct-chg:checked').forEach(function(cb){
      chgKeys[cb.dataset.cgf]=true;
    });
    panel.querySelectorAll('.ct-alt:checked').forEach(function(cb){
      altKeys[cb.dataset.alf]=true;
    });
  }

  var doc=parseSrcdoc(srcdoc);
  var pType=getProposalType(doc);
  var hasCarOption=!!doc.querySelector('[id*="-car-option"]');
  applyTransforms(doc,pType,selectedKeys,priceOverrides,hasCarOption,_tripType);

  // Put flights in date order (and merge package flights under one heading)
  var sortBox=_pd.getElementById('ctSortChrono');
  // Sorting only applies to Package mode: in Normal mode each ticket keeps Sabre's order
  var arranged=arrangeFlights(doc,pType,packageData,_mode==='package'&&(sortBox?sortBox.checked:true));

  // Apply label overrides. Flights still carrying their default name are renamed
  // "Flight 1", "Flight 2"... in the order they now appear; typed-in names are kept.
  var optByKey={};_opts.forEach(function(o){optByKey[o.key]=o;});
  _opts.forEach(function(o){
    if(o.type!=='air'||!arranged.names[o.key])return;
    var typed=labelOverrides[o.key];
    if(!typed||(o.isDefaultLabel&&typed===o.label))labelOverrides[o.key]=arranged.names[o.key];
  });
  Object.keys(labelOverrides).forEach(function(key){
    var parts=key.split('-'),num=parts[0],type=parts[1];
    var titleEl=doc.getElementById(pType+'-'+num+'-'+type+'-segment-title');
    if(titleEl)titleEl.innerHTML='<strong style="color:#005561">'+labelOverrides[key]+'</strong>';
  });

  // Apply CHG - add yellow "Change" chip next to title, append "additional cost" after price
  Object.keys(chgKeys).forEach(function(key){
    var parts=key.split('-'),num=parts[0],type=parts[1];
    // Add chip next to title
    var titleEl=doc.getElementById(pType+'-'+num+'-'+type+'-segment-title');
    if(titleEl){
      var chip=doc.createElement('span');
      chip.style.cssText='display:inline-block;background:#fff8e1;color:#7a5800;border:1px solid #ffe082;border-radius:3px;padding:1px 7px;font-size:10px;font-weight:700;margin-left:8px;vertical-align:middle;white-space:nowrap;';
      chip.textContent='Change';
      titleEl.querySelector('strong').appendChild(chip);
    }
    // Add "additional cost" after price - only if price not hidden
    if(!hidePriceKeys[key]){
      var priceEl=doc.getElementById(pType+'-'+num+'-'+type+'-total-price');
      if(priceEl){
        var ac=doc.createElement('span');
        ac.style.cssText='font-size:11px;font-style:italic;font-weight:700;color:#555;margin-left:8px;white-space:nowrap;vertical-align:middle;';
        ac.textContent='additional cost';
        priceEl.querySelector('strong')?priceEl.querySelector('strong').appendChild(ac):priceEl.appendChild(ac);
      }
    }
  });

  // Apply ALT chip
  Object.keys(altKeys).forEach(function(key){
    var parts=key.split('-'),num=parts[0],type=parts[1];
    var titleEl=doc.getElementById(pType+'-'+num+'-'+type+'-segment-title');
    if(titleEl&&titleEl.querySelector('strong')){
      var chip=doc.createElement('span');
      chip.style.cssText='display:inline-block;background:#005561;color:#fff;border:1px solid #005561;border-radius:3px;padding:1px 7px;font-size:10px;font-weight:700;margin-left:8px;vertical-align:middle;white-space:nowrap;';
      chip.textContent='Alternative';
      titleEl.querySelector('strong').appendChild(chip);
    }
  });

  // Apply hide price
  Object.keys(hidePriceKeys).forEach(function(key){
    var parts=key.split('-');
    var priceEl=doc.getElementById(pType+'-'+parts[0]+'-'+parts[1]+'-total-price');
    if(priceEl)priceEl.style.display='none';
    // Also hide the currency span
    var header=doc.getElementById(pType+'-'+parts[0]+'-'+parts[1]+'-header');
    if(header){
      var priceCell=header.querySelector('[id*="-total-price"]');
      if(priceCell)priceCell.style.visibility='hidden';
    }
  });

  // Apply package
  if(packageData&&packageData.keys.length){
    packageData.keys.forEach(function(key,idx){
      var parts=key.split('-'),num=parts[0],type=parts[1];
      var headerTable=doc.getElementById(pType+'-'+num+'-'+type+'-header');
      if(!headerTable)return;
      if(idx===0){
        // First: set label and price
        var titleEl=doc.getElementById(pType+'-'+num+'-'+type+'-segment-title');
        if(titleEl)titleEl.innerHTML='<strong style="color:#005561">'+packageData.label+'</strong>';
        var priceEl=doc.getElementById(pType+'-'+num+'-'+type+'-total-price');
        if(priceEl){
          var walker=doc.createTreeWalker(priceEl,NodeFilter.SHOW_TEXT,null,false);
          var node,last=null;
          while((node=walker.nextNode())){if(/[\d,]+\.\d{2}/.test(node.nodeValue))last=node;}
          if(last)last.nodeValue=last.nodeValue.replace(/[\d,]+\.\d{2}/,packageData.price);
        }
      }else{
        // Rest: hide entire header table
        headerTable.style.display='none';
      }
    });
  }

  var iframe=getIframe();
  if(!iframe){alert('Could not find proposal iframe.');return;}
  var btn=_pd.getElementById('ctDoCopy');
  if(btn){btn.textContent='⏳ Applying...';btn.disabled=true;}

  iframe.addEventListener('load',function onLoad(){
    iframe.removeEventListener('load',onLoad);
    if(btn){
      btn.textContent='✓ Applied!';
      var clipBtn=_pd.getElementById('ctDoClip');if(clipBtn)clipBtn.disabled=false;
      btn.style.background='#28a745';
      btn.disabled=false;
      setTimeout(function(){btn.textContent='✔ Apply';btn.style.background='';},6000);
    }
  },{once:true});

  // Flights as tables. Package price stays in its heading; every other ticket's price goes under its flights.
  try{
    var leadKey=arranged.leadKey;
    buildFlightTables(doc,parseSrcdoc(srcdoc),pType,function(key){return key!==leadKey;});
  }catch(e){if(window.console)console.warn('TIDY table layout skipped',e);}

  _lastOut='<!DOCTYPE html>'+doc.documentElement.outerHTML;
  iframe.setAttribute('srcdoc',_lastOut);
}

// ── Observer ──────────────────────────────────────────────────────────────────
// Sabre changes the page constantly; check for the Share window at most ~3 times a second
var _injectQueued=false;
var _obs=new MutationObserver(function(){
  if(_injectQueued)return;
  _injectQueued=true;
  setTimeout(function(){_injectQueued=false;injectTidyButton();},300);
});
_pd.__mtgTidyShow=showPanel;
if(_pd.body)_obs.observe(_pd.body,{childList:true,subtree:true});
setTimeout(injectTidyButton,500);

if(_pd.querySelector('.trip-proposal-share-modal'))showPanel();
})();
