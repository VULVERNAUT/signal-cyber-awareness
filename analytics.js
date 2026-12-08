(()=>{
  const {years,reports,categories}=window.signalResearch;
  const kk=document.documentElement.lang==='kk';
  const t=(ru,kz)=>kk?kz:ru;
  const normalize=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().trim();
  const year=$('#data-year'),metric=$('#compare-metric'),category=$('#compare-type'),query=$('#query'),group=$('#data-group');
  const numberFormat=options=>kk?kazakhNumbers(options):new Intl.NumberFormat('ru-RU',options);
  const exact=numberFormat({maximumFractionDigits:3}),short=numberFormat({maximumFractionDigits:2});
  const allYears='all';
  const periodLabel=years[0]+'–'+years.at(-1);
  const reportedYears=years.filter(y=>y>=2023);
  const victimYears=years.filter(y=>y<2023);
  const period=y=>y===allYears?periodLabel:y;
  const recentCountLabel=t('Обращения за 2023–2025','2023–2025 жж. өтініштер');
  const victimCountLabel=t('Пострадавшие за 2020–2022','2020–2022 жж. жәбірленушілер');
  const countLabel=y=>y<=2022?t('Пострадавшие','Жәбірленушілер'):t('Обращения','Өтініштер');
  const totalCount=years.reduce((sum,y)=>sum+reports[y].totalComplaints,0);
  const totalLoss=years.reduce((sum,y)=>sum+reports[y].lossBillions,0);
  const approxLoss='≈ '+numberFormat({maximumFractionDigits:1}).format(totalLoss)+' млрд $';
  const lossLabel=t('Потери, долл. США','Шығын, АҚШ доллары');
  const allCategoriesLabel=t('Все категории IC3','IC3-тің барлық санаты');
  const coverageNote=t('Суммы по категориям включают опубликованные значения. Охват отдельных категорий менялся. В сводке пострадавшие за 2020–2022 и обращения за 2023–2025 показаны отдельно.','Санаттар бойынша жарияланған мәндер қосылды. Кейбір санаттардың қамту аясы өзгерген. 2020–2022 жылдардағы жәбірленушілер мен 2023–2025 жылдардағы өтініштер бөлек көрсетілген.');
  function sumCategory(c,periodYears,key){
    const values=periodYears.map(y=>c.years[y][key]).filter(value=>value!=null);
    return values.length?values.reduce((sum,value)=>sum+value,0):null;
  }
  function valueFor(c,y,key){
    if(y!==allYears)return c.years[y][key];
    return sumCategory(c,key==='complaints'?reportedYears:years,key);
  }
  function originalNames(c,y){
    if(y!==allYears)return c.years[y].english;
    return [...new Set(years.map(year=>c.years[year].english).filter(Boolean))].join(' / ');
  }
  const heatStops=['low','mild','mid','high','max'];
  function shade(element,value,maximum,minimum){
    if(value==null)return;
    const ratio=minimum===undefined
      ? Math.sqrt(value/Math.max(1,maximum))
      : maximum>minimum?(value-minimum)/(maximum-minimum):.5;
    const position=ratio*(heatStops.length-1);
    const lower=Math.min(Math.floor(position),heatStops.length-2);
    const blend=((position-lower)*100).toFixed(1)+'%';
    element.dataset.heat=Math.max(1,Math.ceil(ratio*heatStops.length));
    element.style.setProperty('--heat','color-mix(in srgb, var(--heat-'+heatStops[lower]+'), var(--heat-'+heatStops[lower+1]+') '+blend+')');
  }
  const unavailable=t('Нет отдельной строки в годовом отчёте','Жылдық есепте жеке жол жоқ');
  const noticeLabel=t('Отдельное уведомление IC3','IC3-тің бөлек хабарламасы');
  let sort='complaints',direction=-1,rank='loss';
  function shown(value,key){
    if(value==null)return unavailable;
    return exact.format(value)+(key==='loss'?' $':'');
  }
  function filtered(){
    const term=normalize(query.value),y=year.value;
    return categories.filter(c=>(group.value==='all'||c.group===group.value)&&normalize(c.label+' '+originalNames(c,y)).includes(term))
      .sort((a,b)=>{
        if(sort==='label')return direction*a.label.localeCompare(b.label,kk?'kk':'ru');
        const left=valueFor(a,y,sort),right=valueFor(b,y,sort);
        if(left==null||right==null)return Number(left==null)-Number(right==null);
        return direction*(left-right);
      });
  }
  function compare(){
    const c=categories.find(x=>x.id===category.value),key=metric.value;
    const isMoney=key==='loss';
    const supplement=c?.supplement;
    const values=years.map(y=>c?c.years[y][key]:isMoney?reports[y].lossBillions:reports[y].totalComplaints);
    const published=values.filter(v=>v!=null);
    const min=Math.min(...published),max=Math.max(...published);
    const formatValue=value=>!c&&isMoney?exact.format(value)+' млрд $':shown(value,key);
    const heading=c?.label??allCategoriesLabel;
    $('#compare-heading').textContent=heading;
    const selectionLabel=category.parentElement.querySelector('.selection-label');
    if(selectionLabel)selectionLabel.textContent=heading;
    const bars=$('#compare-bars');bars.replaceChildren();
    for(const [i,y] of years.entries()){
      const v=values[i],row=el('div',null,'compare-row');
      const notice=v==null&&supplement?.notice.year===y?supplement.notice:null;
      const value=notice?comparisonValue(v,key,notice):formatValue(v);
      const line=el('div');line.append(el('span',String(y)),el('strong',value));row.append(line);
      if(v!=null){
        const meter=document.createElement('meter');meter.min=0;meter.max=Math.max(1,max);meter.value=v;
        shade(row,v,max,min);
        meter.setAttribute('aria-label',y+' · '+(isMoney?t('Потери','Шығын'):c?countLabel(y):t('Обращения','Өтініштер')));
        meter.setAttribute('aria-valuetext',formatValue(v));row.append(meter);
      }else if(notice){
        row.classList.add('compare-supplement');
        row.append(link(noticeLabel,notice.url));
      }else row.classList.add('unreported');
      bars.append(row);
    }
    const last=years.at(-1),prev=years.at(-2),a=values.at(-2),b=values.at(-1);
    const diff=b-a,sign=diff>0?'+':diff<0?'−':'';
    const trend=prev+' → '+last+': '+sign+formatValue(Math.abs(diff))+(a?' ('+sign+short.format(100*Math.abs(diff)/a)+'%)':'')+'.';
    let note='';
    if(['phishing','card-check','data-breach','real-estate','malware'].includes(c?.id))note=t('Название или охват категории менялись. Точные названия приведены в таблице.','Санаттың атауы немесе қамту аясы өзгерген. Түпнұсқа атаулар кестеде берілген.');
    if(c&&!isMoney)note+=' '+t('До 2023 года по категориям IC3 считал пострадавших, затем — обращения.','2023 жылға дейін IC3 санаттар бойынша жәбірленушілерді, кейін өтініштерді санаған.');
    $('#compare-delta').textContent=(a!=null&&b!=null?trend+' ':'')+note.trim();
    const totals=$('#compare-total');totals.replaceChildren();
    if(!c){
      totals.append(el('li',t('Всего за ','Барлығы · ')+periodLabel+' · '+(isMoney?approxLoss:exact.format(totalCount)+' '+t('обращений','өтініш'))));
    }else if(isMoney){
      const availableYears=years.filter(y=>c.years[y].loss!=null);
      const coverage=availableYears.length===years.length?periodLabel:availableYears.join(', ');
      totals.append(el('li',t('Потери по опубликованным строкам · ','Жарияланған жолдардағы шығын · ')+coverage+' · '+shown(sumCategory(c,availableYears,key),key)));
    }else{
      totals.append(el('li',victimCountLabel+' · '+shown(sumCategory(c,victimYears,key),key)),el('li',recentCountLabel+' · '+shown(sumCategory(c,reportedYears,key),key)));
    }
    const refs=$('#compare-sources');refs.replaceChildren();refs.hidden=!supplement;
    if(supplement){
      const {notice,fcc}=supplement;
      const {from,to,complaints,approximateLoss}=notice.earlier;
      const period=from+'–'+to;
      const amount=short.format(approximateLoss/1e6)+' млн $';
      const total=el('p',t('Общий итог IC3 за '+period+' годы — '+exact.format(complaints)+' обращений и около '+amount+' потерь. ',
        'IC3-тің '+period+' жылдардағы жиынтығы — '+exact.format(complaints)+' өтініш, шығын шамамен '+amount+'. '));
      total.append(link(noticeLabel,notice.url));
      const other=el('p',t('FCC в '+fcc.year+' году получила около '+exact.format(fcc.approximateComplaints)+' жалоб на подмену SIM или перенос номера. У FCC свой учёт жалоб. ',
        'FCC '+fcc.year+' жылы SIM-картаны ауыстыру немесе нөмірді көшіру алаяқтығы туралы шамамен '+exact.format(fcc.approximateComplaints)+' шағым алған. FCC шағымдарды бөлек есептейді. '));
      other.append(link(t('Документ FCC, прим. 13','FCC құжаты, 13-ескертпе'),fcc.url));
      refs.append(total,other);
    }
    document.dispatchEvent(new Event('signal:data-view-change'));
  }
  function comparisonValue(annual,key,notice){
    if(!notice)return shown(annual,key);
    if(key==='complaints')return exact.format(notice.complaints)+t(' обращений',' өтініш');
    const floor=short.format(notice.lossLowerBound/1e6)+' млн $';
    return t('Более '+floor,floor+'-дан астам');
  }
  function ranking(){
    const y=year.value,ranking=$('#rank-list');
    const rows=categories.map(c=>({category:c,value:valueFor(c,y,rank)})).filter(item=>item.value!=null).sort((a,b)=>b.value-a.value).slice(0,5);
    const maximum=rows[0]?.value??0,minimum=rows.at(-1)?.value??0;
    ranking.replaceChildren();
    const description=rank==='loss'?period(y)+' · '+lossLabel:y===allYears?recentCountLabel:y+' · '+countLabel(y);
    $('#rank-unit').textContent=description+' · '+t('среди выбранных тем','таңдалған тақырыптар арасында');
    for(const {category:c,value} of rows){
      const a=link('', '#category-compare','rank-item');
      shade(a,value,maximum,minimum);
      const header=el('span',null,'rank-caption');
      const suffix=rank==='loss'&&value>=1e9?t(' млрд $',' млрд $'):rank==='loss'&&value>=1e6?t(' млн $',' млн $'):'';
      const formatted=suffix?short.format(value/(value>=1e9?1e9:1e6))+suffix:shown(value,rank);
      header.append(el('span',c.label),el('strong',formatted));
      a.setAttribute('aria-label',c.label+' · '+shown(value,rank)+' · '+t('Сравнить по годам','Жылдар бойынша салыстыру'));
      const bar=document.createElement('progress');bar.max=Math.max(1,maximum);bar.value=value;bar.setAttribute('aria-hidden','true');
      a.append(header,bar);a.addEventListener('click',()=>{
        category.value=c.id;metric.value=rank;compare();$('#category-title').focus({preventScroll:true});
      });ranking.append(a);
    }
    $$('[data-rank]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rank===rank)));
  }
  function recordCell(title,value,maximum){
    const cell=el('td'),caption=el('span',title,'record-label');
    cell.setAttribute('role','cell');
    caption.setAttribute('aria-hidden','true');
    const figure=el('span',value==null?'—':exact.format(value),'record-value');
    shade(figure,value,maximum);
    cell.append(caption,figure);
    return cell;
  }
  function table(){
    const groupLabel=group.parentElement.querySelector('.selection-label');
    if(groupLabel)groupLabel.textContent=group.selectedOptions[0].textContent;
    const y=year.value,isAll=y===allYears,rows=filtered(),body=$('#data-rows');
    const countMax=Math.max(1,...categories.map(c=>valueFor(c,y,'complaints')??0));
    const lossMax=Math.max(1,...categories.map(c=>valueFor(c,y,'loss')??0));
    const victimMax=isAll?Math.max(1,...categories.map(c=>sumCategory(c,victimYears,'complaints')??0)):0;
    body.replaceChildren();
    for(const c of rows){
      const row=el('tr'),label=el('th',c.label);label.scope='row';
      row.setAttribute('role','row');label.setAttribute('role','rowheader');
      label.append(el('span',originalNames(c,y)||unavailable));
      if(isAll){
        const publishedYears=years.filter(year=>c.years[year].loss!=null);
        if(publishedYears.length!==years.length){
          label.append(el('span',t('Потери по опубликованным годам · ','Жарияланған жылдардағы шығын · ')+publishedYears.join(', ')));
        }
      }else if(c.supplement?.notice.year===Number(y)){
        const chart=link(t('Данные из уведомления IC3','IC3 хабарламасындағы деректер'),'data.html?year='+y+'&category='+c.id+'#category-compare');
        const note=el('span');note.append(chart);label.append(note);
      }
      const count=recordCell(isAll?recentCountLabel:countLabel(y),valueFor(c,y,'complaints'),countMax);
      if(isAll){
        const victims=sumCategory(c,victimYears,'complaints');
        const earlier=el('small',victimCountLabel+' · ','record-victims');
        const figure=el('span',victims==null?'—':exact.format(victims));
        shade(figure,victims,victimMax);
        earlier.append(figure);
        count.append(earlier);
      }
      row.append(label,count,recordCell(t('Потери, $','Шығын, $'),valueFor(c,y,'loss'),lossMax));
      body.append(row);
    }
    if(!rows.length){const row=el('tr'),td=el('td',t('Совпадений нет. Измените запрос или группу.','Ештеңе табылмады. Сұрауды немесе топты өзгертіңіз.'));td.colSpan=3;td.setAttribute('role','cell');row.setAttribute('role','row');row.append(td);body.append(row);}
    $('#table-status').textContent=period(y)+' · '+t('Показано тем: ','Көрсетілген тақырыптар: ')+rows.length+' / '+categories.length;
    $('#export').disabled=!rows.length;
    for(const th of $$('[data-head]')){
      const active=th.dataset.head===sort;
      if(active)th.setAttribute('aria-sort',direction>0?'ascending':'descending');else th.removeAttribute('aria-sort');
      th.querySelector('span').textContent=active?(direction>0?'↑':'↓'):'↕';
    }
    $('[data-head="complaints"] .sort-label').textContent=isAll?recentCountLabel:countLabel(y);
  }
  function selectYear(){
    const y=year.value,isAll=y===allYears;
    $('#total-count').textContent=exact.format(isAll?totalCount:reports[y].totalComplaints);
    $('#total-loss').textContent=isAll?approxLoss:exact.format(reports[y].lossBillions)+' млрд $';
    $('#period-caption').textContent=isAll?t('Сводка за период','Кезең қорытындысы'):t('Годовой срез','Жылдық көрсеткіштер');
    $('#period-note').hidden=!isAll;
    $('#period-note').textContent=coverageNote;
    $('#year-insight').textContent=isAll?t('Итоги за '+periodLabel+' получены сложением годовых сводок IC3. Сумма потерь приблизительна из-за округления в отчётах.','IC3-тің '+periodLabel+' жылдардағы есептері қосылды. Есептердегі дөңгелектеуге байланысты шығын сомасы шамамен берілген.'):reports[y].insight;
    $('#table-year').textContent=period(y);$$('[data-chart-year]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.chartYear===y)));ranking();table();
    document.dispatchEvent(new Event('signal:data-view-change'));
  }
  const annualLosses=years.map(y=>reports[y].lossBillions);
  const annualLossMin=Math.min(...annualLosses),annualLossMax=Math.max(...annualLosses);
  for(const bar of $$('[data-chart-year]')){
    const chartYear=bar.dataset.chartYear;
    shade(bar,reports[chartYear].lossBillions,annualLossMax,annualLossMin);
    bar.addEventListener('click',()=>{year.value=chartYear;selectYear();});
  }
  $$('[data-rank]').forEach(b=>b.addEventListener('click',()=>{rank=b.dataset.rank;ranking();}));
  $$('[data-sort]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.sort;direction=k===sort?-direction:k==='label'?1:-1;sort=k;table();}));
  $('#export').addEventListener('click',()=>{
    const y=year.value,isAll=y===allYears;
    const headers=[t('Период','Кезең'),t('Категория','Санат'),t('Исходные названия IC3','IC3-тегі түпнұсқа атаулар')];
    headers.push(...(isAll?[recentCountLabel,victimCountLabel]:[countLabel(y)]),lossLabel);
    if(isAll)headers.push(t('Годы с данными о потерях','Шығын деректері бар жылдар'));
    const records=[headers,...filtered().map(c=>{
      const row=[period(y),c.label,originalNames(c,y),valueFor(c,y,'complaints')??''];
      if(isAll)row.push(sumCategory(c,victimYears,'complaints')??'');
      row.push(valueFor(c,y,'loss')??'');
      if(isAll)row.push(years.filter(year=>c.years[year].loss!=null).join(', '));
      return row;
    })];
    const csv='\ufeff'+records.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a=link('CSV',url);a.download='signal-ic3-'+period(y)+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  year.addEventListener('change',selectYear);group.addEventListener('change',table);query.addEventListener('input',table);
  const params=new URLSearchParams(location.search),linkedYear=params.get('year');
  if(linkedYear===allYears)year.value=allYears;
  if(years.map(String).includes(linkedYear))year.value=linkedYear;
  const linkedCategory=params.get('category');
  if(linkedCategory==='all'||categories.some(c=>c.id===linkedCategory))category.value=linkedCategory;
  if(['complaints','loss'].includes(params.get('metric')))metric.value=params.get('metric');
  [metric,category].forEach(x=>x.addEventListener('change',compare));selectYear();compare();
})();
