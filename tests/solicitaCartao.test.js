// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

// Informe o número do grupo:
const grupo = 'GRUPO 06';

// Informe os nomes completos dos integrantes:
const integrantes = [
  'Danilo Barros de Novaes',
  'Eduardo Magalhães',
  'Filipi Emanuel Pinto Teixeira',
  'Eyshila Serena Ferreira Mota',
  'Patrícia Santos Ramos'
];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(', ')}`);

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

const { solicitarCartao } = require('../src/solicitaCartao');
const { consultarInadimplencia } = require('../src/consultaCliente');

// Substitui o módulo externo por um mock automático do Jest.
jest.mock('../src/consultaCliente');

const NOME = 'Maria Oliveira';
const CPF = '123.456.789-00';

describe('solicitarCartao', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  describe('A. Validação da idade', () => {
    test('lança exceção quando a idade é inferior a 18 anos', () => {
      consultarInadimplencia.mockReturnValue(false);

      expect(() => solicitarCartao(NOME, 17, CPF, 3000)).toThrow(
        'Idade inválida'
      );
    });

    test('lança exceção quando a idade não é inteira', () => {
      consultarInadimplencia.mockReturnValue(false);

      expect(() => solicitarCartao(NOME, 18.5, CPF, 3000)).toThrow(
        'Idade inválida'
      );
    });

    test('não consulta a inadimplência quando a idade é inválida', () => {
      expect(() => solicitarCartao(NOME, 17, CPF, 3000)).toThrow();
      expect(() => solicitarCartao(NOME, 20.5, CPF, 3000)).toThrow();

      expect(consultarInadimplencia).not.toHaveBeenCalled();
    });

    test('permite prosseguir para a análise com idade igual a 18 anos', () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(NOME, 18, CPF, 3000);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(resultado.modalidade).toBe('Padrão');
    });
  });

  describe('B. Consulta de inadimplência', () => {
    test('nega a solicitação de cliente inadimplente', () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao(NOME, 30, CPF, 3000);

      expect(resultado.modalidade).toBe('Não aprovado');
      expect(resultado.limite).toBe(0);
      expect(resultado.motivo).toBe('Cliente possui inadimplência');
    });

    test('encaminha o CPF informado para a função de consulta', () => {
      consultarInadimplencia.mockReturnValue(false);

      solicitarCartao(NOME, 30, CPF, 3000);

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(consultarInadimplencia).toHaveBeenCalledWith(CPF);
    });

    test('a inadimplência impede o Premium mesmo com renda alta', () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao(NOME, 30, CPF, 10000);

      expect(resultado.modalidade).toBe('Não aprovado');
      expect(resultado.modalidade).not.toBe('Premium');
      expect(resultado.limite).toBe(0);
    });
  });

  describe('C. Análise da renda', () => {
    beforeEach(() => {
      consultarInadimplencia.mockReturnValue(false);
    });

    test('reprova cliente adimplente com renda inferior a R$ 1.500', () => {
      const resultado = solicitarCartao(NOME, 30, CPF, 1499.99);

      expect(resultado.modalidade).toBe('Não aprovado');
      expect(resultado.limite).toBe(0);
      expect(resultado.motivo).toBe('Renda insuficiente');
    });

    test('aprova Padrão com renda exatamente igual a R$ 1.500', () => {
      const resultado = solicitarCartao(NOME, 30, CPF, 1500);

      expect(resultado.modalidade).toBe('Padrão');
      expect(resultado.limite).toBe(1500);
      expect(resultado.motivo).toBe('Solicitação aprovada');
    });

    test('aprova Padrão com renda de R$ 4.999,99', () => {
      const resultado = solicitarCartao(NOME, 30, CPF, 4999.99);

      expect(resultado.modalidade).toBe('Padrão');
      expect(resultado.limite).toBe(1500);
    });

    test('aprova Premium com renda exatamente igual a R$ 5.000', () => {
      const resultado = solicitarCartao(NOME, 30, CPF, 5000);

      expect(resultado.modalidade).toBe('Premium');
      expect(resultado.limite).toBe(10000);
      expect(resultado.motivo).toBe('Solicitação aprovada');
    });

    test('aprova Premium com renda superior a R$ 5.000', () => {
      const resultado = solicitarCartao(NOME, 30, CPF, 12000);

      expect(resultado.modalidade).toBe('Premium');
      expect(resultado.limite).toBe(10000);
    });
  });

  describe('D. Retorno da função', () => {
    beforeEach(() => {
      consultarInadimplencia.mockReturnValue(false);
    });

    test('retorna objeto com nome, modalidade, limite e motivo', () => {
      const resultado = solicitarCartao(NOME, 30, CPF, 3000);

      expect(resultado).toHaveProperty('nome');
      expect(resultado).toHaveProperty('modalidade');
      expect(resultado).toHaveProperty('limite');
      expect(resultado).toHaveProperty('motivo');
      expect(resultado).toEqual({
        nome: NOME,
        modalidade: 'Padrão',
        limite: 1500,
        motivo: 'Solicitação aprovada'
      });
    });

    test('remove espaços em branco no início e no fim do nome', () => {
      const resultado = solicitarCartao('   Maria Oliveira   ', 30, CPF, 3000);

      expect(resultado.nome).toBe('Maria Oliveira');
    });
  });
});
