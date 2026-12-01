import { useEffect, useState } from 'react'
import './App.css'

type FinnhubQuote = {
  c: number
  d: number
  dp: number
  pc: number
}

type QuoteState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'loaded'; quote: FinnhubQuote }

const marketAssets = [
  { symbol: 'AAPL', name: 'Apple Inc.', publiclyTraded: true },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', publiclyTraded: true },
  { symbol: 'INTC', name: 'Intel Corporation', publiclyTraded: true },
  { symbol: 'MSFT', name: 'Microsoft Corporation', publiclyTraded: true },
  { symbol: 'ANTHROPIC', name: 'Anthropic', publiclyTraded: false },
  { symbol: 'TSLA', name: 'Tesla, Inc.', publiclyTraded: true },
] as const

function isFinnhubQuote(value: unknown): value is FinnhubQuote {
  return (
    typeof value === 'object' &&
    value !== null &&
    'c' in value &&
    typeof value.c === 'number' &&
    Number.isFinite(value.c) &&
    'd' in value &&
    typeof value.d === 'number' &&
    Number.isFinite(value.d) &&
    'dp' in value &&
    typeof value.dp === 'number' &&
    Number.isFinite(value.dp) &&
    'pc' in value &&
    typeof value.pc === 'number' &&
    Number.isFinite(value.pc)
  )
}

function StockQuote({ symbol, name }: { symbol: string; name: string }) {
  const apiKey = import.meta.env.VITE_FINNHUB_API_KEY
  const [state, setState] = useState<QuoteState>(() =>
    apiKey
      ? { status: 'loading' }
      : { status: 'error', message: 'API 키가 설정되지 않았습니다.' },
  )

  useEffect(() => {
    if (!apiKey) {
      return
    }

    const controller = new AbortController()

    async function fetchQuote() {
      try {
        const url = new URL('https://finnhub.io/api/v1/quote')
        url.searchParams.set('symbol', symbol)
        url.searchParams.set('token', apiKey)

        const response = await fetch(url, { signal: controller.signal })

        if (!response.ok) {
          throw new Error(`시세 요청 실패 (${response.status})`)
        }

        const data: unknown = await response.json()

        if (!isFinnhubQuote(data) || data.c <= 0) {
          throw new Error('유효한 시세 데이터가 없습니다.')
        }

        setState({ status: 'loaded', quote: data })
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          return
        }

        setState({
          status: 'error',
          message: error instanceof Error ? error.message : '시세를 불러오지 못했습니다.',
        })
      }
    }

    void fetchQuote()

    return () => controller.abort()
  }, [apiKey, symbol])

  const formattedPrice = (price: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(price)

  return (
    <article className="stock-card" aria-label={`${name} (${symbol})`}>
      <div className="stock-identity">
        <span className="stock-symbol">{symbol}</span>
        <span className="stock-company">{name}</span>
      </div>
      {state.status === 'loading' && (
        <p className="stock-status" role="status">시세 불러오는 중...</p>
      )}
      {state.status === 'error' && (
        <p className="stock-status stock-error" role="status">{state.message}</p>
      )}
      {state.status === 'loaded' && (
        <div className="stock-data">
          <strong>{formattedPrice(state.quote.c)}</strong>
          <span className={state.quote.d >= 0 ? 'stock-change stock-up' : 'stock-change stock-down'}>
            {state.quote.d > 0 ? '+' : ''}{state.quote.d.toFixed(2)}
            &nbsp;({state.quote.dp > 0 ? '+' : ''}{state.quote.dp.toFixed(2)}%)
          </span>
        </div>
      )}
    </article>
  )
}

function PrivateCompanyCard({ symbol, name }: { symbol: string; name: string }) {
  return (
    <article className="stock-card" aria-label={`${name}, 비상장 기업`}>
      <div className="stock-identity">
        <span className="stock-symbol">{symbol}</span>
        <span className="stock-company">{name}</span>
      </div>
      <div className="stock-data">
        <strong className="private-label">NOT LISTED</strong>
        <span className="stock-status">비상장 기업 · 공개 주가 없음</span>
      </div>
    </article>
  )
}

const signatureMenus = [
  {
    number: '01',
    name: '로즈 골드 라떼',
    englishName: 'Rose Gold Latte',
    description: '장미 향을 머금은 에스프레소와 부드러운 크림의 조화',
    price: '8,500',
    image:
      'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=85',
    alt: '장미 장식이 올려진 크림 커피',
    tag: 'BEST',
  },
  {
    number: '02',
    name: '블랙 포레스트 케이크',
    englishName: 'Black Forest Cake',
    description: '다크 초콜릿과 체리 콩포트가 겹겹이 쌓인 클래식 케이크',
    price: '9,000',
    image:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85',
    alt: '초콜릿 크림과 과일로 장식한 케이크',
    tag: 'SIGNATURE',
  },
  {
    number: '03',
    name: '벨벳 크림 라테',
    englishName: 'Velvet Cream Latte',
    description: '천천히 내린 더블 샷 위에 벨벳처럼 부드러운 크림을 더해',
    price: '8,000',
    image:
      'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85',
    alt: '따뜻한 라테 한 잔',
    tag: 'BARISTA PICK',
  },
  {
    number: '04',
    name: '골든 허니 토스트',
    englishName: 'Golden Honey Toast',
    description: '브리오슈와 계절 과일, 금빛 꿀로 완성한 달콤한 한 접시',
    price: '12,000',
    image:
      'https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=900&q=85',
    alt: '과일과 꿀을 곁들인 프렌치 토스트',
    tag: 'SEASONAL',
  },
]

function App() {
  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Maison de Minuit 홈">
          <span className="brand-mark" aria-hidden="true">✦</span>
          <span className="brand-name">MAISON <i>de</i> MINUIT</span>
          <span className="brand-caption">PATISSERIE · CAFÉ</span>
        </a>
        <nav className="main-nav" aria-label="주요 메뉴">
          <a href="#story">공간 이야기</a>
          <a href="#menu">시그니처 메뉴</a>
          <a href="#visit">오시는 길</a>
        </nav>
        <a className="header-cta" href="#visit">테이블 예약 <span aria-hidden="true">↗</span></a>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <p className="eyebrow"><span /> A LITTLE PARIS IN SEOUL <span /></p>
            <h1>한밤의 파리,<br /><em>달콤한 순간</em>을<br />만나다.</h1>
            <p className="hero-description">
              오래된 파리의 살롱처럼, 시간이 천천히 흐르는 곳.<br />
              정성스러운 한 잔과 디저트로 오늘을 특별하게 만들어 드립니다.
            </p>
            <a className="gold-button" href="#menu">메뉴 둘러보기 <span aria-hidden="true">→</span></a>
            <div className="hero-note">
              <span className="note-line" />
              <span>EST. 2024&nbsp; · &nbsp;SEOUL, KOREA</span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-image-frame">
              <img
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=90"
                alt="따뜻한 조명과 클래식한 분위기의 카페 내부"
              />
              <div className="image-wash" />
            </div>
            <div className="round-seal" aria-label="Since 2024">
              <span className="seal-top">MAISON DE MINUIT</span>
              <span className="seal-star">✦</span>
              <span className="seal-bottom">SWEET MOMENTS · EST. 2024</span>
            </div>
            <span className="hero-ornament" aria-hidden="true">❧</span>
          </div>
          <a className="scroll-cue" href="#story"><span /> SCROLL TO DISCOVER</a>
          <span className="hero-index">01 <i /> 03</span>
        </section>

        <section className="story-section" id="story">
          <div className="section-rule"><span>✦</span></div>
          <p className="eyebrow">A MOMENT OUT OF TIME</p>
          <h2>일상에서 잠시 벗어나<br /><em>나만의 작은 궁전</em>으로</h2>
          <p className="story-copy">
            촛불이 흔들리는 저녁의 살롱, 우아한 금빛 장식과 갓 구운 디저트의 향기.<br className="desktop-break" />
            메종 드 미뉘에서 당신의 하루에 오래 기억될 장면을 더해보세요.
          </p>
          <a className="text-link" href="#visit">우리의 공간 더 알아보기 <span aria-hidden="true">↗</span></a>
          <div className="story-divider"><span>❧</span></div>
        </section>

        <section className="menu-section" id="menu">
          <div className="menu-heading">
            <div>
              <p className="eyebrow">MADE WITH LOVE & A TOUCH OF GOLD</p>
              <h2>작은 사치, <em>시그니처</em></h2>
            </div>
            <p className="menu-intro">메종 드 미뉘만의 레시피로<br />매일 정성껏 준비합니다.</p>
          </div>
          <div className="menu-grid">
            {signatureMenus.map((item) => (
              <article className="menu-card" key={item.number}>
                <div className="menu-image-wrap">
                  <img src={item.image} alt={item.alt} loading="lazy" />
                  <span className="menu-tag">{item.tag}</span>
                  <span className="menu-number">{item.number}</span>
                </div>
                <div className="menu-card-copy">
                  <p className="menu-english">{item.englishName}</p>
                  <div className="menu-title-row">
                    <h3>{item.name}</h3>
                    <span className="menu-price">{item.price}<small>원</small></span>
                  </div>
                  <p className="menu-description">{item.description}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="menu-bottom"><span /> ALL SIGNATURES, MADE FRESH DAILY <span /></div>
          <section className="market-strip" aria-label="애플과 엔비디아 주가">
            <div className="market-heading">
              <p className="eyebrow">A GLANCE AT THE MARKET</p>
              <span>미국 주식 시세 · USD</span>
            </div>
            <div className="stock-grid">
              {marketAssets.map((asset) => (
                asset.publiclyTraded ? (
                  <StockQuote key={asset.symbol} symbol={asset.symbol} name={asset.name} />
                ) : (
                  <PrivateCompanyCard key={asset.symbol} symbol={asset.symbol} name={asset.name} />
                )
              ))}
            </div>
          </section>
        </section>

        <section className="visit-section" id="visit">
          <div className="visit-frame">
            <p className="eyebrow">YOUR TABLE IS WAITING</p>
            <h2>오늘, 당신의 밤을<br /><em>더 아름답게.</em></h2>
            <p>좋은 커피와 달콤한 디저트가 기다리고 있어요.</p>
            <a className="gold-button" href="tel:+8225550198">방문 문의하기 <span aria-hidden="true">↗</span></a>
          </div>
          <div className="visit-details">
            <div><span className="detail-label">ADDRESS</span><p>서울특별시 성동구 서울숲길 24, 1층</p></div>
            <div><span className="detail-label">HOURS</span><p>매일 11:00 – 22:00 <small>(라스트 오더 21:30)</small></p></div>
            <div><span className="detail-label">CONTACT</span><p><a href="tel:+8225550198">02.555.0198</a></p></div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-brand" href="#home">MAISON <i>de</i> MINUIT</a>
        <p>아름다운 밤, 달콤한 기억을 만드는 곳</p>
        <div className="footer-bottom">
          <span>© 2024 MAISON DE MINUIT. ALL RIGHTS RESERVED.</span>
          <span>MADE WITH <i>♥</i> IN SEOUL</span>
          <a href="#home">BACK TO TOP ↑</a>
        </div>
      </footer>
    </div>
  )
}

export default App
