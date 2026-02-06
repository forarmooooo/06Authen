import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { AuthDto } from './dto/auth.dto';
import * as argon2 from 'argon2';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signUp(dto: AuthDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (user) {
      throw new BadRequestException('อีเมลนี้ถูกใช้ไปแล้ว');
    }

    const passwordHash = await argon2.hash(dto.password);
    const newUser = await this.usersService.create({
      email: dto.email,
      passwordHash,
    });

    return {
      message: 'สมัครสมาชิกสำเร็จ',
      userId: newUser._id,
    };
  }

  async signIn(dto: AuthDto) {
    const user = await this.usersService.findByEmailWithPassword(dto.email);
    if (!user) {
      throw new UnauthorizedException('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    }

    const isPasswordValid = await argon2.verify(
      user.passwordHash,
      dto.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    }

    const token = this.jwtService.sign({
      sub: user._id,
      email: user.email,
    });

    return {
      message: 'เข้าสู่ระบบสำเร็จ',
      access_token: token,
      userId: user._id,
    };
  }
}
