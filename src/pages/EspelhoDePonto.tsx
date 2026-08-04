import React, { useState } from 'react'
import { Search } from 'lucide-react'

const EspelhoDePonto: React.FC = () => {
  const [activeTab, setActiveTab] = useState('gerados')
  const [dataGeracao, setDataGeracao] = useState('')
  const [tipo, setTipo] = useState('Todos')
  const [funcionario, setFuncionario] = useState('')

  const tabs = [
    { id: 'gerados', label: 'Ver espelhos gerados' },
    { id: 'funcionario', label: 'Ver espelhos por funcionário' },
    { id: 'personalizados', label: 'Espelhos personalizados' },
  ]

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            Espelho de ponto
            <span className="text-2xl">⭐</span>
          </h1>
          <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg transition">
            Gerar espelho ponto
          </button>
        </div>

        {/* Abas */}
        <div className="flex gap-8 mb-8 border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 font-medium transition ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Filtros */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Filtrar espelhos pontos gerados</h2>

          <div className="grid grid-cols-4 gap-4">
            {/* Data de geração */}
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Data de geração<span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Informe a data de geração"
                value={dataGeracao}
                onChange={(e) => setDataGeracao(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Tipo */}
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Tipo
              </label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-900 focus:outline-none focus:border-blue-500"
              >
                <option>Todos</option>
              </select>
            </div>

            {/* Funcionário */}
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">
                Funcionário
              </label>
              <input
                type="text"
                placeholder="Comece digitando o nome"
                value={funcionario}
                onChange={(e) => setFuncionario(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Botão Filtrar */}
            <div className="flex items-end">
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-md transition">
                Filtrar
              </button>
            </div>
          </div>
        </div>

        {/* Estado Vazio */}
        <div className="bg-white rounded-lg shadow-sm p-12">
          <div className="flex flex-col items-center justify-center py-12">
            {/* Ícone de busca com lupa */}
            <div className="w-32 h-32 mb-6">
              <svg viewBox="0 0 200 200" className="w-full h-full text-blue-200" fill="none" stroke="currentColor" strokeWidth="2">
                {/* Smartphone */}
                <rect x="50" y="20" width="100" height="140" rx="8" className="text-blue-100" fill="currentColor" strokeWidth="1.5" stroke="currentColor" />
                <rect x="60" y="35" width="80" height="100" rx="4" className="text-blue-50" fill="currentColor" />
                <circle cx="100" cy="160" r="3" fill="currentColor" />
                
                {/* Linhas de conteúdo */}
                <line x1="65" y1="45" x2="135" y2="45" strokeWidth="1.5" />
                <line x1="65" y1="55" x2="135" y2="55" strokeWidth="1.5" />
                <line x1="65" y1="65" x2="135" y2="65" strokeWidth="1.5" />
                <line x1="65" y1="75" x2="135" y2="75" strokeWidth="1.5" />
                <line x1="65" y1="85" x2="120" y2="85" strokeWidth="1.5" />
                
                {/* Lupa */}
                <circle cx="130" cy="110" r="25" className="text-blue-300" fill="none" strokeWidth="2.5" />
                <line x1="148" y1="128" x2="168" y2="148" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="110" y1="140" x2="150" y2="100" stroke="currentColor" strokeWidth="1" opacity="0.5" strokeDasharray="2,2" />
              </svg>
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mb-2">Nenhum espelho de ponto gerado</h3>
            
            <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg transition mt-6">
              Gerar novo espelho de ponto
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EspelhoDePonto
