/* global jest, describe, beforeEach, test, expect */
// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

// Informe o número do grupo:
const grupo = 'GRUPO XX'

// Informe os nomes completos dos integrantes:
const integrantes = [
  'Nome completo do aluno 1',
  'Nome completo do aluno 2',
  'Nome completo do aluno 3'
]

console.log(`Executando testes do ${grupo}`)
console.log(`Integrantes: ${integrantes.join(', ')}`)

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

jest.mock('../src/consultaCliente')

const { consultarInadimplencia } = require('../src/consultaCliente')
const { solicitarCartao } = require('../src/solicitaCartao')

describe('Testes da função solicitarCartao', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  // ==========================================
  // 1. TESTES DE IDADE
  // ==========================================

  test('deve rejeitar idade inferior a 18 anos', () => {
    expect(() => solicitarCartao('João Silva', 17, '12345678901', 5000))
      .toThrow('Idade inválida')

    expect(consultarInadimplencia).not.toHaveBeenCalled()
  })

  test('deve rejeitar idade não inteira', () => {
    expect(() => solicitarCartao('João Silva', 18.5, '12345678901', 5000))
      .toThrow('Idade inválida')

    expect(consultarInadimplencia).not.toHaveBeenCalled()
  })

  test('deve rejeitar idade em formato de texto', () => {
    expect(() => solicitarCartao('João Silva', '25', '12345678901', 5000))
      .toThrow('Idade inválida')

    expect(consultarInadimplencia).not.toHaveBeenCalled()
  })

  test('deve aceitar idade mínima de 18 anos', () => {
    consultarInadimplencia.mockReturnValue(false)

    const resultado = solicitarCartao(
      'João Silva', 18, '12345678901', 1500
    )

    expect(resultado.modalidade).toBe('Padrão')
  })

  // ==========================================
  // 2. TESTES DE INADIMPLÊNCIA
  // ==========================================

  test('deve negar cartão para cliente inadimplente', () => {
    consultarInadimplencia.mockReturnValue(true)

    const resultado = solicitarCartao(
      'Maria Souza', 30, '12345678901', 10000
    )

    expect(resultado).toEqual({
      nome: 'Maria Souza',
      modalidade: 'Não aprovado',
      limite: 0,
      motivo: 'Cliente possui inadimplência'
    })
  })

  test('deve consultar inadimplência utilizando o CPF informado', () => {
    consultarInadimplencia.mockReturnValue(false)

    solicitarCartao('Maria Souza', 30, '98765432100', 3000)

    expect(consultarInadimplencia).toHaveBeenCalledWith('98765432100')
    expect(consultarInadimplencia).toHaveBeenCalledTimes(1)
  })

  // ==========================================
  // 3. TESTES DE FRONTEIRA DA RENDA
  // ==========================================

  test('deve negar cartão para renda de 1499.99', () => {
    consultarInadimplencia.mockReturnValue(false)

    const resultado = solicitarCartao(
      'Pedro Lima', 25, '12345678901', 1499.99
    )

    expect(resultado.modalidade).toBe('Não aprovado')
    expect(resultado.limite).toBe(0)
    expect(resultado.motivo).toBe('Renda insuficiente')
  })

  test('deve aprovar cartão padrão para renda de 1500', () => {
    consultarInadimplencia.mockReturnValue(false)

    const resultado = solicitarCartao(
      'Ana Costa', 28, '12345678901', 1500
    )

    expect(resultado.modalidade).toBe('Padrão')
    expect(resultado.limite).toBe(1500)
  })

  test('deve aprovar cartão padrão para renda de 4999.99', () => {
    consultarInadimplencia.mockReturnValue(false)

    const resultado = solicitarCartao(
      'Carlos Alves', 35, '12345678901', 4999.99
    )

    expect(resultado.modalidade).toBe('Padrão')
    expect(resultado.limite).toBe(1500)
  })

  test('deve aprovar cartão premium para renda de 5000', () => {
    consultarInadimplencia.mockReturnValue(false)

    const resultado = solicitarCartao(
      'Juliana Reis', 40, '12345678901', 5000
    )

    expect(resultado.modalidade).toBe('Premium')
    expect(resultado.limite).toBe(10000)
  })

  test('deve aprovar cartão premium para renda superior a 5000', () => {
    consultarInadimplencia.mockReturnValue(false)

    const resultado = solicitarCartao(
      'Roberto Dias', 45, '12345678901', 10000
    )

    expect(resultado.modalidade).toBe('Premium')
    expect(resultado.limite).toBe(10000)
  })

  // ==========================================
  // 4. TESTE DO TRATAMENTO DO NOME
  // ==========================================

  test('deve remover espaços no início e no final do nome', () => {
    consultarInadimplencia.mockReturnValue(false)

    const resultado = solicitarCartao(
      '  Fernanda Silva  ', 30, '12345678901', 3000
    )

    expect(resultado.nome).toBe('Fernanda Silva')
  })
})
