import { useState } from 'react'

const initialAddress = {
  cep: '',
  logradouro: '',
  bairro: '',
  localidade: '',
  uf: '',
}

export default function App() {
  const [cep, setCep] = useState('')
  const [address, setAddress] = useState(initialAddress)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])

  function formatCep(value) {
    return value.replace(/\D/g, '').slice(0, 8)
  }

  async function handleSearch(event) {
    event.preventDefault()
    const cleanedCep = formatCep(cep)

    if (cleanedCep.length !== 8) {
      setError('Digite um CEP válido com 8 números.')
      setAddress(initialAddress)
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await fetch(`https://viacep.com.br/ws/${cleanedCep}/json/`)
      const data = await response.json()

      if (data.erro) {
        throw new Error('CEP não encontrado.')
      }

      const result = {
        cep: data.cep,
        logradouro: data.logradouro,
        bairro: data.bairro,
        localidade: data.localidade,
        uf: data.uf,
      }

      setAddress(result)
      setHistory((current) => [result, ...current.filter((item) => item.cep !== result.cep)].slice(0, 5))
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível consultar o CEP.')
      setAddress(initialAddress)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <section className="wrapper">
        <div className="content">
          <div className="header">
            <p className="eyebrow">Projeto React com API</p>
            <h1>Consulta de CEP</h1>
            <p>
              Aplicação para buscar endereços utilizando a API pública do ViaCEP.
            </p>
          </div>

          <form className="search-form" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Ex.: 01001000"
              value={cep}
              onChange={(event) => setCep(formatCep(event.target.value))}
              maxLength={8}
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Consultando...' : 'Buscar CEP'}
            </button>
          </form>

          {error && <p className="error-message">{error}</p>}

          <div className="result-card">
            <h2>Resultado</h2>
            <dl>
              <div>
                <dt>CEP</dt>
                <dd>{address.cep || '—'}</dd>
              </div>
              <div>
                <dt>Logradouro</dt>
                <dd>{address.logradouro || '—'}</dd>
              </div>
              <div>
                <dt>Bairro</dt>
                <dd>{address.bairro || '—'}</dd>
              </div>
              <div>
                <dt>Cidade</dt>
                <dd>{address.localidade || '—'}</dd>
              </div>
              <div>
                <dt>UF</dt>
                <dd>{address.uf || '—'}</dd>
              </div>
            </dl>
          </div>
        </div>

        <aside className="history-card">
          <h2>Últimas buscas</h2>
          {history.length === 0 ? (
            <p>Nenhuma consulta realizada ainda.</p>
          ) : (
            <ul>
              {history.map((item) => (
                <li key={item.cep}>
                  <strong>{item.cep}</strong>
                  <span>
                    {item.logradouro ? `${item.logradouro}, ` : ''}
                    {item.localidade} - {item.uf}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </section>
    </main>
  )
}
