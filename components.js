const h = React.createElement;

function IntroCredit() {
  return h(React.Fragment, null,
    h('p', null, 'Ruang Warga ', h('span', null, '— Gagasan untuk Indonesia')),
    h('small', null, 'Made by Vicko Ardiansayh R.')
  );
}

function AuthorByline() {
  return h(React.Fragment, null,
    h('span', { className: 'byline-icon', 'aria-hidden': 'true' }, 'RW'),
    h('span', null,
      h('strong', null, 'Made By Vicko Ardiansyah Reyes')
    )
  );
}

function VerticalMark() {
  return h('span', { 'aria-label': 'Suara publik, tata kelola, masa depan' }, 'SUARA PUBLIK · TATA KELOLA · MASA DEPAN');
}

ReactDOM.createRoot(document.getElementById('intro-credit')).render(h(IntroCredit));
ReactDOM.createRoot(document.getElementById('author-byline')).render(h(AuthorByline));
ReactDOM.createRoot(document.getElementById('vertical-mark')).render(h(VerticalMark));
