import { useState } from 'react';
import { Settings, Clock } from 'lucide-react';
import Select from '../components/Select';

interface RegrasGeraisDosPontos {
  aplicativoRequerFoto: string;
  webRequerFoto: string;
  qrCodeRequerFoto: string;
  marQTabRequerFoto: string;
  marQTabRequerLocalizacao: string;
  modopontoRequerFoto: string;
  solicitarLocalTrabalhando: string;
}

export default function RegrasDoPonto() {
  const [regrasGerais, setRegrasGerais] = useState<RegrasGeraisDosPontos>({
    aplicativoRequerFoto: 'Sim',
    webRequerFoto: 'Não',
    qrCodeRequerFoto: 'Sim',
    marQTabRequerFoto: 'Sim',
    marQTabRequerLocalizacao: 'Não',
    modopontoRequerFoto: 'Não',
    solicitarLocalTrabalhando: 'Sim',
  });

  const [controleHoras, setControleHoras] = useState({
    tipoTolerancia: 'Acumulada no dia',
    toleranciaAcumulada: 10,
    tipoControle: 'Banco de horas',
    adicionarPercentuais: true,
    podeJustificar: 'Não',
    he1Percentual: 50,
    he2Percentual: 100,
    usarHE1: true,
    usarHE2: true,
    // Configuração de períodos
    seguntaHE1: true,
    seguntaHE2: true,
    seguntaDuracao: '02:00',
    sabadoHE1: true,
    sabadoHE2: true,
    sabadoDuracao: '02:00',
    domingoHE1: false,
    domingoHE2: true,
    feriadoHE1: false,
    feriadoHE2: true,
  });

  const [adicionalNoturno, setAdicionalNoturno] = useState({
    usarAdicionalNoturno: 'Sim',
    inicioAdicionalNoturno: '22:00',
    fimAdicionalNoturno: '05:00',
  });

  const [bloqueioSolicitacoes, setBloqueioSolicitacoes] = useState({
    bloquearSolicitacaoAjuste: 'Não',
    restringirSolicitacaoFerias: 'Não',
  });

  const [liberacaoPorIP, setLiberacaoPorIP] = useState({
    ativarLiberacaoPorIP: false,
  });

  const opcoes = [
    { label: 'Sim', value: 'Sim' },
    { label: 'Não', value: 'Não' },
  ];

  const handleChange = (field: keyof RegrasGeraisDosPontos, value: string | number) => {
    setRegrasGerais((prev) => ({
      ...prev,
      [field]: String(value),
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="bg-white p-6 mb-6 -mx-6 px-6 -mt-6">
        <h1 className="text-3xl font-bold text-gray-900">Regras do ponto</h1>
      </div>

      {/* Regras Gerais do Ponto */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="flex items-center gap-3 mb-8">
          <Settings className="w-5 h-5 text-indigo-700" />
          <h2 className="text-lg font-semibold text-gray-900">Regras gerais do ponto</h2>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Coluna 1 */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Ao registrar ponto pelo aplicativo, é necessário tirar foto? <span className="text-red-500">*</span>
            </label>
            <Select
              options={opcoes}
              value={regrasGerais.aplicativoRequerFoto}
              onChange={(value) => handleChange('aplicativoRequerFoto', value)}
              placeholder="Selecione..."
            />
          </div>

          {/* Coluna 2 */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Ao registrar ponto pelo web, é necessário tirar foto? <span className="text-red-500">*</span>
            </label>
            <Select
              options={opcoes}
              value={regrasGerais.webRequerFoto}
              onChange={(value) => handleChange('webRequerFoto', value)}
              placeholder="Selecione..."
            />
            <div className="mt-3 flex items-start gap-2 text-sm text-gray-600 bg-indigo-50 p-3 rounded">
              <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <span>Caso o funcionário não libere a permissão de uso de câmera em seu computador, o ponto será registrado sem foto.</span>
            </div>
          </div>

          {/* Coluna 3 */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Ao registrar ponto por QR Code, é necessário tirar foto? <span className="text-red-500">*</span>
            </label>
            <Select
              options={opcoes}
              value={regrasGerais.qrCodeRequerFoto}
              onChange={(value) => handleChange('qrCodeRequerFoto', value)}
              placeholder="Selecione..."
            />
          </div>

          {/* Coluna 1 - Linha 2 */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Ao registrar ponto pelo MarQTab, é necessário tirar foto? <span className="text-red-500">*</span>
            </label>
            <Select
              options={opcoes}
              value={regrasGerais.marQTabRequerFoto}
              onChange={(value) => handleChange('marQTabRequerFoto', value)}
              placeholder="Selecione..."
            />
          </div>

          {/* Coluna 2 - Linha 2 */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Ao registrar ponto pelo MarQTab, é necessário enviar a localização? <span className="text-red-500">*</span>
            </label>
            <Select
              options={opcoes}
              value={regrasGerais.marQTabRequerLocalizacao}
              onChange={(value) => handleChange('marQTabRequerLocalizacao', value)}
              placeholder="Selecione..."
            />
          </div>

          {/* Coluna 3 - Linha 2 */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-900 mb-2">
              <span>Ao registrar ponto, solicitar o local que o funcionário está trabalhando? <span className="text-red-500">*</span></span>
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M12 20a8 8 0 100-16 8 8 0 000 16z" />
              </svg>
            </label>
            <Select
              options={opcoes}
              value={regrasGerais.solicitarLocalTrabalhando}
              onChange={(value) => handleChange('solicitarLocalTrabalhando', value)}
              placeholder="Selecione..."
            />
          </div>

          {/* Coluna 1 - Linha 3 */}
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Ao registrar ponto pelo Modo Ponto, é necessário tirar foto? <span className="text-red-500">*</span>
            </label>
            <Select
              options={opcoes}
              value={regrasGerais.modopontoRequerFoto}
              onChange={(value) => handleChange('modopontoRequerFoto', value)}
              placeholder="Selecione..."
            />
            <div className="mt-3 flex items-start gap-2 text-sm text-gray-600 bg-indigo-50 p-3 rounded">
              <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <span>Caso não libere a permissão de uso de câmera em seu computador, o ponto será registrado sem foto.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controle de Horas */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <Clock className="w-5 h-5 text-indigo-700" />
          <h2 className="text-lg font-semibold text-gray-900">Controle de horas</h2>
        </div>

        {/* Aviso Atenção 1 */}
        <div className="mb-6 p-3 bg-red-50 border-l-4 border-red-500 rounded">
          <div className="flex gap-2">
            <span className="font-semibold text-red-600">ATENÇÃO:</span>
            <span className="text-gray-700">Consulte sua convenção sindical antes de alterar os valores.</span>
          </div>
        </div>

        {/* Configurações Principais */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Tipo de tolerância <span className="text-red-500">*</span>
            </label>
            <Select
              options={[
                { label: 'Acumulada no dia', value: 'Acumulada no dia' },
                { label: 'Outra opção', value: 'Outra opção' },
              ]}
              value={controleHoras.tipoTolerancia}
              onChange={(value) => setControleHoras((prev) => ({ ...prev, tipoTolerancia: String(value) }))}
              placeholder="Selecione..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Tolerância acumulada no dia <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={controleHoras.toleranciaAcumulada}
                onChange={(e) => setControleHoras((prev) => ({ ...prev, toleranciaAcumulada: parseInt(e.target.value) || 0 }))}
                className="flex-1 px-3 py-2 border border-gray-300 rounded text-gray-900"
              />
              <div className="px-3 py-2 bg-gray-100 text-gray-600 rounded">min</div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              &nbsp;
            </label>
            <div className="flex items-center gap-2 pt-1">
              <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-8">
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Tipo de controle de horas <span className="text-red-500">*</span>
            </label>
            <Select
              options={[
                { label: 'Banco de horas', value: 'Banco de horas' },
                { label: 'Outra opção', value: 'Outra opção' },
              ]}
              value={controleHoras.tipoControle}
              onChange={(value) => setControleHoras((prev) => ({ ...prev, tipoControle: String(value) }))}
              placeholder="Selecione..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              &nbsp;
            </label>
            <div className="flex items-center gap-3 pt-1">
              <input
                type="checkbox"
                checked={controleHoras.adicionarPercentuais}
                onChange={(e) => setControleHoras((prev) => ({ ...prev, adicionarPercentuais: e.target.checked }))}
                className="w-4 h-4 rounded"
              />
              <span className="text-sm text-gray-900">Adicionar percentuais de horas extras ao saldo</span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-2">
            O colaborador pode justificar as horas extras do dia? <span className="text-red-500">*</span>
          </label>
          <Select
            options={opcoes}
            value={controleHoras.podeJustificar}
            onChange={(value) => setControleHoras((prev) => ({ ...prev, podeJustificar: String(value) }))}
            placeholder="Selecione..."
          />
        </div>

        {/* Aviso Atenção 2 */}
        <div className="mt-6 mb-8 p-3 bg-red-50 border-l-4 border-red-500 rounded">
          <div className="flex gap-2">
            <span className="font-semibold text-red-600">ATENÇÃO:</span>
            <span className="text-gray-700">Horas excedentes sofrem aplicação de um percentual antes de serem contabilizadas ao saldo total do funcionário de acordo com a <a href="#" className="text-blue-600 hover:underline">configuração efetuada</a>.</span>
          </div>
        </div>

        {/* Percentuais de Hora Extra */}
        <div className="mb-8">
          <h3 className="text-base font-semibold text-gray-900 mb-6">Percentuais de hora extra:</h3>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                1º período de hora extra (HE 1) <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={controleHoras.he1Percentual}
                  onChange={(e) => setControleHoras((prev) => ({ ...prev, he1Percentual: parseInt(e.target.value) || 0 }))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded text-gray-900"
                />
                <div className="px-3 py-2 bg-gray-100 text-gray-600 rounded">%</div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                2º período de hora extra (HE 2) <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={controleHoras.he2Percentual}
                  onChange={(e) => setControleHoras((prev) => ({ ...prev, he2Percentual: parseInt(e.target.value) || 0 }))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded text-gray-900"
                />
                <div className="px-3 py-2 bg-gray-100 text-gray-600 rounded">%</div>
              </div>
            </div>
          </div>
        </div>

        {/* Configuração de Períodos */}
        <div>
          <h3 className="text-base font-semibold text-gray-900 mb-6">Configuração de períodos:</h3>
          <div className="border border-gray-200 rounded p-6 bg-white space-y-5 max-w-md">
            {/* Segunda a sexta */}
            <div className="pb-4 border-b border-gray-200">
              <div className="flex items-center gap-3 mb-2">
                <span className="font-bold text-gray-900">Segunda a sexta:</span>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={controleHoras.seguntaHE1}
                    onChange={(e) => setControleHoras((prev) => ({ ...prev, seguntaHE1: e.target.checked }))}
                    className="w-5 h-5 rounded accent-indigo-600"
                  />
                  <span className="text-sm text-gray-900">Usar HE 1</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={controleHoras.seguntaHE2}
                    onChange={(e) => setControleHoras((prev) => ({ ...prev, seguntaHE2: e.target.checked }))}
                    className="w-5 h-5 rounded accent-indigo-600"
                  />
                  <span className="text-sm text-gray-900">Usar HE 2</span>
                </div>
              </div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">
                Duração do 1º período <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2 w-56">
                <input
                  type="time"
                  value={controleHoras.seguntaDuracao}
                  onChange={(e) => setControleHoras((prev) => ({ ...prev, seguntaDuracao: e.target.value }))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded text-gray-900 bg-gray-50"
                />
                <div className="px-4 py-2 bg-gray-100 text-gray-600 rounded text-sm">horas</div>
              </div>
            </div>

            {/* Sábado */}
            <div className="pb-4 border-b border-gray-200">
              <div className="flex items-center gap-3 mb-2">
                <span className="font-bold text-gray-900">Sábado:</span>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={controleHoras.sabadoHE1}
                    onChange={(e) => setControleHoras((prev) => ({ ...prev, sabadoHE1: e.target.checked }))}
                    className="w-5 h-5 rounded accent-indigo-600"
                  />
                  <span className="text-sm text-gray-900">Usar HE 1</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={controleHoras.sabadoHE2}
                    onChange={(e) => setControleHoras((prev) => ({ ...prev, sabadoHE2: e.target.checked }))}
                    className="w-5 h-5 rounded accent-indigo-600"
                  />
                  <span className="text-sm text-gray-900">Usar HE 2</span>
                </div>
              </div>
              <label className="block text-sm font-semibold text-gray-600 mb-1">
                Duração do 1º período <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2 w-56">
                <input
                  type="time"
                  value={controleHoras.sabadoDuracao}
                  onChange={(e) => setControleHoras((prev) => ({ ...prev, sabadoDuracao: e.target.value }))}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded text-gray-900 bg-gray-50"
                />
                <div className="px-4 py-2 bg-gray-100 text-gray-600 rounded text-sm">horas</div>
              </div>
            </div>

            {/* Domingo */}
            <div className="pb-4 border-b border-gray-200">
              <div className="flex items-center gap-3 mb-2">
                <span className="font-bold text-gray-900">Domingo:</span>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={controleHoras.domingoHE1}
                    onChange={(e) => setControleHoras((prev) => ({ ...prev, domingoHE1: e.target.checked }))}
                    className="w-5 h-5 rounded accent-indigo-600"
                  />
                  <span className="text-sm text-gray-900">Usar HE 1</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={controleHoras.domingoHE2}
                    onChange={(e) => setControleHoras((prev) => ({ ...prev, domingoHE2: e.target.checked }))}
                    className="w-5 h-5 rounded accent-indigo-600"
                  />
                  <span className="text-sm text-gray-900">Usar HE 2</span>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                Todas as horas extras serão contabilizadas como <span className="font-bold text-gray-900">Hora Extra 2</span>
              </p>
            </div>

            {/* Feriados */}
            <div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-gray-900">Feriados:</span>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={controleHoras.feriadoHE1}
                    onChange={(e) => setControleHoras((prev) => ({ ...prev, feriadoHE1: e.target.checked }))}
                    className="w-5 h-5 rounded accent-indigo-600"
                  />
                  <span className="text-sm text-gray-900">Usar HE 1</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={controleHoras.feriadoHE2}
                    onChange={(e) => setControleHoras((prev) => ({ ...prev, feriadoHE2: e.target.checked }))}
                    className="w-5 h-5 rounded accent-indigo-600"
                  />
                  <span className="text-sm text-gray-900">Usar HE 2</span>
                </div>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Todas as horas extras serão contabilizadas como <span className="font-bold text-gray-900">Hora Extra 2</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Adicional Noturno - Card Separado */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <Clock className="w-5 h-5 text-indigo-700" />
          <h2 className="text-lg font-semibold text-gray-900">Adicional Noturno</h2>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Utilizar adicional noturno? <span className="text-red-500">*</span>
            </label>
            <Select
              options={opcoes}
              value={adicionalNoturno.usarAdicionalNoturno}
              onChange={(value) => setAdicionalNoturno((prev) => ({ ...prev, usarAdicionalNoturno: String(value) }))}
              placeholder="Selecione..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Início do adicional noturno. <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              value={adicionalNoturno.inicioAdicionalNoturno}
              onChange={(e) => setAdicionalNoturno((prev) => ({ ...prev, inicioAdicionalNoturno: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded text-gray-900 bg-gray-50"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Fim do adicional noturno. <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              value={adicionalNoturno.fimAdicionalNoturno}
              onChange={(e) => setAdicionalNoturno((prev) => ({ ...prev, fimAdicionalNoturno: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded text-gray-900 bg-gray-50"
            />
          </div>
        </div>
      </div>

      {/* Bloqueio de Solicitações - Card Separado */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <svg className="w-5 h-5 text-indigo-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <h2 className="text-lg font-semibold text-gray-900">Bloqueio de solicitações</h2>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Bloquear solicitação de ajuste para fechamento? <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Select
                options={opcoes}
                value={bloqueioSolicitacoes.bloquearSolicitacaoAjuste}
                onChange={(value) => setBloqueioSolicitacoes((prev) => ({ ...prev, bloquearSolicitacaoAjuste: String(value) }))}
                placeholder="Selecione..."
              />
              <svg className="absolute right-12 top-3 w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2">
              Restringir solicitação de férias? <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Select
                options={opcoes}
                value={bloqueioSolicitacoes.restringirSolicitacaoFerias}
                onChange={(value) => setBloqueioSolicitacoes((prev) => ({ ...prev, restringirSolicitacaoFerias: String(value) }))}
                placeholder="Selecione..."
              />
              <svg className="absolute right-12 top-3 w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Liberar Ponto para IPs Específicos - Card Separado */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <svg className="w-5 h-5 text-indigo-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h2 className="text-lg font-semibold text-gray-900">Liberar ponto para IPs específicos</h2>
        </div>

        <p className="text-sm text-gray-600 mb-4">
          Caso sua empresa queira liberar que o ponto só possa ser marcado caso o funcionário esteja acessando a internet em um IP específico (pela rede da empresa, por exemplo).
        </p>

        <div className="flex items-center gap-3 mb-6">
          <input
            type="checkbox"
            checked={liberacaoPorIP.ativarLiberacaoPorIP}
            onChange={(e) => setLiberacaoPorIP((prev) => ({ ...prev, ativarLiberacaoPorIP: e.target.checked }))}
            className="w-4 h-4 rounded accent-indigo-600"
          />
          <span className="text-sm text-gray-900">Ativar liberação por IP</span>
        </div>

        <div className="p-3 bg-red-50 border-l-4 border-red-500 rounded">
          <div className="flex gap-2">
            <span className="font-semibold text-red-600">ATENÇÃO:</span>
            <span className="text-gray-700 text-sm">Ação válida apenas para registro de ponto via MarQWeb (Computador). É necessário que a rede esteja configurada como <span className="font-bold">IP fixo</span> e não variável.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
