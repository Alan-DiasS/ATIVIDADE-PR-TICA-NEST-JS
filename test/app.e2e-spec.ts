import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { TypeOrmModule } from '@nestjs/typeorm';

describe('Recurso Usuário (E2E)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        AppModule,
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          dropSchema: true,
          entities: [__dirname + '/../src/**/entities/*.entity.ts'],
          synchronize: true,
        }),
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('✅ Deve Cadastrar Usuário', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/usuarios/cadastrar')
      .send({
        nome: 'Alan',
        usuario: 'alan@email.com',
        senha: '123456',
        foto: 'foto.png',
      })
      .expect(201);

    expect(resposta.body).toHaveProperty('id');
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    expect(resposta.body.usuario).toBe('alan@email.com');
  });

  it('❌ Não Deve Cadastrar Usuário Duplicado', async () => {
    await request(app.getHttpServer())
      .post('/usuarios/cadastrar')
      .send({
        nome: 'Alan',
        usuario: 'alan@email.com',
        senha: '123456',
        foto: 'foto.png',
      })
      .expect(400);
  });

  it('✅ Deve Autenticar Usuário', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/usuarios/logar')
      .send({
        usuario: 'alan@email.com',
        senha: '123456',
      })
      .expect(200);

    expect(resposta.body).toHaveProperty('token');
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    token = resposta.body.token;
  });

  it('✅ Deve Listar todos os Usuários', async () => {
    const resposta = await request(app.getHttpServer())
      .get('/usuarios/all')
      .set('Authorization', token)
      .expect(200);

    expect(Array.isArray(resposta.body)).toBe(true);
  });

  it('✅ Deve Atualizar os dados de um Usuário', async () => {
    const resposta = await request(app.getHttpServer())
      .put('/usuarios/atualizar')
      .set('Authorization', token)
      .send({
        id: 1,
        nome: 'Alan Atualizado',
        usuario: 'alan@email.com',
        senha: '123456',
        foto: 'nova-foto.png',
      })
      .expect(200);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    expect(resposta.body.nome).toBe('Alan Atualizado');
  });
});
