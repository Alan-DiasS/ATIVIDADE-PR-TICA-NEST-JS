import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Post,
  Put,
} from '@nestjs/common';

interface Usuario {
  id: number;
  nome: string;
  usuario: string;
  senha: string;
  foto?: string;
}

@Controller('/usuarios')
export class UsuarioController {
  private usuarios: Usuario[] = [];
  private id = 1;

  @Post('/cadastrar')
  cadastrar(@Body() novoUsuario: Usuario) {
    const usuarioExiste = this.usuarios.find(
      (u) => u.usuario === novoUsuario.usuario,
    );

    if (usuarioExiste) {
      throw new HttpException('Usuário já existe', HttpStatus.BAD_REQUEST);
    }

    const usuario = {
      ...novoUsuario,
      id: this.id++,
    };

    this.usuarios.push(usuario);
    return usuario;
  }

  @HttpCode(HttpStatus.OK)
  @Post('/logar')
  logar(@Body() login: { usuario: string; senha: string }) {
    const usuarioValido = this.usuarios.find(
      (u) => u.usuario === login.usuario && u.senha === login.senha,
    );

    if (!usuarioValido) {
      throw new HttpException(
        'Usuário ou senha inválidos',
        HttpStatus.UNAUTHORIZED,
      );
    }

    return {
      token: 'token-fake',
    };
  }

  @Get('/all')
  listar() {
    return this.usuarios;
  }

  @Put('/atualizar')
  atualizar(@Body() usuarioAtualizado: Usuario) {
    const index = this.usuarios.findIndex((u) => u.id === usuarioAtualizado.id);

    if (index === -1) {
      throw new HttpException('Usuário não encontrado', HttpStatus.NOT_FOUND);
    }

    this.usuarios[index] = usuarioAtualizado;
    return usuarioAtualizado;
  }
}
