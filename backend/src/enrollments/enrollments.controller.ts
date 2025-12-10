import { Controller, Post, Get, Param, Body, UseGuards, Req, BadRequestException, ParseIntPipe } from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { EnrollmentsService } from './enrollments.service';

@Controller('enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Get()
  async list() {
    return this.enrollmentsService.findAll();
  }

  @Get(':id')
  async getOne(@Param('id', ParseIntPipe) id: number) {
    return this.enrollmentsService.findOne(id);
  }

  // Voluntarios se inscriben a proyectos
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Req() req: any, @Body() dto: { projectId: number }) {
    if (req.user.role !== 'volunteer') {
      throw new BadRequestException('Solo voluntarios pueden inscribirse');
    }
    return this.enrollmentsService.create({ ...dto, volunteerId: req.user.userId });
  }

  // ONG actualiza status de enrollment (aprobar/rechazar/completar)
  @UseGuards(JwtAuthGuard)
  @Post(':id/status')
  async updateStatus(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: { status: string }
  ) {
    if (req.user.role !== 'ong') {
      throw new BadRequestException('Solo ONGs pueden actualizar status');
    }
    return this.enrollmentsService.updateStatus(id, dto.status, req.user.userId);
  }
}