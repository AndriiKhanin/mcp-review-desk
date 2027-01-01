import {readFileSync,writeFileSync} from 'node:fs';

const docs=new URL('../docs/',import.meta.url);
const origin='https://andriikhanin.github.io/mcp-review-desk/';
const copy={
  en:{
    file:'enterprise.html',alternate:'enterprise-ru.html',language:'RU',description:'Monitor your MCP projects every 15 minutes on your own host. Plans from €29 per month, with a separate pilot and CI implementation.',
    nav:['Monitoring','Pilot & CI','Methodology','Read in Russian'],
    title:'Know when your MCP server changes',
    abstract:'Monitor your MCP projects every 15 minutes on your own host. See what worsened, what recovered and when it happened.',
    choose:'See monitoring plans',tryDemo:'Try the offline demo',
    example:'Example project · Product catalog',events:[['09:00','Check passed'],['09:15','Price check failed'],['09:30','Recovery confirmed']],
    figure:'Illustrative timeline. The checks you configure determine what monitoring can detect.',
    plans:'Monthly monitoring',single:'One monitored project',team:'Up to three monitored projects',month:'/ month',
    included:'Both plans include checks every 15 minutes, history, period comparisons, incident and recovery records, and report exports.',
    channels:'Supported channels include email, Slack, Teams, Jira and GitHub. You provide the host and provider accounts. We confirm the applicable channels and support scope before ordering.',
    contact:'Discuss monitoring setup',services:'One-time engineering services',
    pilotTitle:'Pilot · €190 once',
    pilot:'For a specific problem you want explained. For example, your catalog tool returns a valid reply with the wrong price. We agree on one scenario, reproduce it with synthetic data, explain the findings in a report and rerun it once within 30 days.',
    pilotLink:'Plan a pilot',
    ciTitle:'CI implementation · €590 total',
    ci:'Includes the pilot, a working check in one of your CI workflows, handover of the tests, a walkthrough and 30 days of Enterprise without automatic renewal.',
    ciKeep:'What stays with your team after day 30',
    ciDetails:'Your repository keeps the agreed test cases, runner and CI configuration. That job uses your own test environment and access. It runs without a Review Desk account or an active Enterprise licence as long as your CI and test environment are available.',
    acceptance:'At handover, your engineer runs the job with Enterprise disconnected. The job must stop on the known error and pass on the corrected result.',
    ciLink:'Try the standalone CI example',pricing:'Monitoring is ordered separately. If a pilot has already been paid for, agree the implementation balance before placing an order.',
    method:'Public methodology',methodText:'See how we choose expected results, distinguish a confirmed mismatch from missing evidence, and correct disputed findings.',
    methodLink:'Read the methodology',project:'Project home'
  },
  ru:{
    file:'enterprise-ru.html',alternate:'enterprise.html',language:'EN',description:'Мониторинг MCP-проектов каждые 15 минут на вашем хосте. Тарифы от 29 € в месяц, отдельно пилот и внедрение в CI.',
    nav:['Мониторинг','Пилот и CI','Методика','Read in English'],
    title:'Узнайте, что изменилось на вашем MCP-сервере',
    abstract:'Проверяйте MCP-проекты каждые 15 минут на своём хосте. В журнале видно, что ухудшилось, когда проблема появилась и когда всё восстановилось.',
    choose:'Посмотреть тарифы',tryDemo:'Открыть автономное демо',
    example:'Пример проекта · Каталог товаров',events:[['09:00','Проверка пройдена'],['09:15','Расхождение в ценах'],['09:30','Восстановление подтверждено']],
    figure:'Учебный пример. Мониторинг выявляет изменения в рамках настроенных проверок.',
    plans:'Ежемесячный мониторинг',single:'Один проект',team:'До трёх проектов',month:'в месяц',
    included:'В обоих тарифах — проверки каждые 15 минут, история, сравнение периодов, журнал инцидентов и восстановления и экспорт отчётов.',
    channels:'Доступные каналы — почта, Slack, Teams, Jira и GitHub. Хост и аккаунты провайдеров на вашей стороне. Каналы и объём поддержки согласуем до заказа.',
    contact:'Обсудить подключение',services:'Разовые инженерные услуги',
    pilotTitle:'Пилот · 190 € разово',
    pilot:'Для разбора конкретной проблемы. Например, каталог возвращает корректный по формату ответ с неверной ценой. Согласуем один сценарий, воспроизведём его на синтетических данных, объясним результат в отчёте и один раз повторим проверку в течение 30 дней.',
    pilotLink:'Согласовать пилот',
    ciTitle:'Внедрение в CI · 590 € всего',
    ci:'Включает пилот, работающую проверку в одном процессе CI, передачу тестов, разбор и 30 дней Enterprise без автопродления.',
    ciKeep:'Что остаётся у команды после 30 дней',
    ciDetails:'В вашем репозитории остаются согласованные тесты, программа для их запуска и конфигурация CI. Проверка использует вашу тестовую среду и доступы. Пока они и CI доступны, тест запускается без аккаунта Review Desk и действующей лицензии Enterprise.',
    acceptance:'При приёмке ваш инженер запускает проверку с отключённым Enterprise. Задание CI должно остановиться на известной ошибке и пройти после её исправления.',
    ciLink:'Попробовать автономный пример для CI',pricing:'Мониторинг подключается отдельно. Если вы уже оплатили пилот, согласуйте остаток за внедрение до заказа.',
    method:'Публичная методика',methodText:'Как мы определяем ожидаемый результат, отличаем расхождение от отсутствия данных и проверяем спорные выводы.',
    methodLink:'Читать методику',project:'На главную'
  }
};

function render(lang,c){
  const [monitoring,services,method,language]=c.nav;
  const price=n=>lang==='en'?'€'+n:n+' €';
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="description" content="${c.description}">
<link rel="canonical" href="${origin+c.file}">
<link rel="alternate" hreflang="${lang==='en'?'ru':'en'}" href="${origin+c.alternate}">
<link rel="stylesheet" href="enterprise.css">
<title>${monitoring} · MCP Review Desk Enterprise</title>
</head>
<body>
<header class="top wrap">
  <a class="brand" href="index.html">MCP Review Desk Enterprise</a>
  <nav class="nav" aria-label="MCP Review Desk">
    <a href="#monitoring">${monitoring}</a><a href="#services">${services}</a><a href="#method">${method}</a>
    <a href="${c.alternate}" hreflang="${lang==='en'?'ru':'en'}" aria-label="${language}">${c.language}</a>
  </nav>
</header>
<main class="wrap">
  <section class="hero" aria-labelledby="headline">
    <div class="hero-copy"><h1 id="headline">${c.title}</h1><p>${c.abstract}</p>
      <a class="button primary" href="#monitoring">${c.choose}</a>
    </div>
    <figure class="signal">
      <table><caption>${c.example}</caption><tbody>
      ${c.events.map(([time,event],i)=>`<tr><th scope="row"><time>${time}</time></th><td class="${i===1?'warning':'good'}">${event}</td></tr>`).join('\n      ')}
      </tbody></table>
      <figcaption>${c.figure}</figcaption>
    </figure>
  </section>
  <section id="monitoring" aria-labelledby="plans">
    <h2 id="plans">${c.plans}</h2><p>${c.included}</p>
    <div class="plans">
      <article class="plan"><h3>Single</h3><p><strong class="price">${price(29)}</strong> ${c.month}</p><p>${c.single}</p></article>
      <article class="plan"><h3>Team</h3><p><strong class="price">${price(49)}</strong> ${c.month}</p><p>${c.team}</p></article>
    </div>
    <p class="neutral">${c.channels}</p>
    <a class="button" href="mailto:contact@khanincreative.com?subject=MCP%20Review%20Desk%20Monitoring">${c.contact}</a>
  </section>
  <section id="services" aria-labelledby="services-title">
    <h2 id="services-title">${c.services}</h2>
    <div class="services">
      <article id="pilot" class="service"><h3>${c.pilotTitle}</h3>
        <div><p>${c.pilot}</p><a href="scope.html">${c.pilotLink}</a></div>
      </article>
      <article id="ci" class="service"><h3>${c.ciTitle}</h3>
        <div><p>${c.ci}</p><div class="handover"><strong>${c.ciKeep}</strong>
          <p>${c.ciDetails}</p><p>${c.acceptance}</p>
          <a href="check.html#keep">${c.ciLink}</a></div>
        </div>
      </article>
    </div>
    <p class="neutral">${c.pricing}</p>
  </section>
  <section id="method" aria-labelledby="method-title">
    <h2 id="method-title">${c.method}</h2><p>${c.methodText}</p>
    <div class="actions"><a href="enterprise-demo.html#method">${c.methodLink}</a>
      <a href="enterprise-demo.html#demo">${c.tryDemo}</a></div>
  </section>
</main>
<footer class="footer wrap"><a href="index.html">${c.project}</a>
  <a href="mailto:contact@khanincreative.com">contact@khanincreative.com</a></footer>
</body>
</html>
`;
}

for(const [lang,c] of Object.entries(copy)){
  const path=new URL(c.file,docs),html=render(lang,c);
  if(process.argv.includes('--check')){
    if(readFileSync(path,'utf8').replaceAll('\r\n','\n')!==html)throw Error('Regenerate '+c.file);
  }else writeFileSync(path,html);
}
