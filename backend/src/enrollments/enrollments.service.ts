import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class EnrollmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.enrollment.findMany({
      include: {
        volunteer: { select: { id: true, name: true, lastName: true, email: true } },
        project: { select: { id: true, title: true, org: { select: { id: true, name: true } } } }
      },
      orderBy: { id: 'desc' },
    });
  }

  async findOne(id: number) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id },
      include: {
        volunteer: { select: { id: true, name: true, lastName: true, email: true } },
        project: { select: { id: true, title: true, org: { select: { id: true, name: true } } } }
      }
    });
    if (!enrollment) throw new NotFoundException('Inscripción no encontrada');
    return enrollment;
  }

  async create(dto: { projectId: number; volunteerId: number }) {
    // Verificar que el proyecto existe y está activo
    const project = await this.prisma.project.findUnique({ where: { id: dto.projectId } });
    if (!project) throw new NotFoundException('Proyecto no encontrado');
    if (project.status !== 'active') throw new BadRequestException('Proyecto no está activo');

    // Verificar que no esté ya inscrito
    const existing = await this.prisma.enrollment.findUnique({
      where: { volunteerId_projectId: { volunteerId: dto.volunteerId, projectId: dto.projectId } }
    });
    if (existing) throw new BadRequestException('Ya estás inscrito en este proyecto');

    return this.prisma.enrollment.create({
      data: {
        volunteerId: dto.volunteerId,
        projectId: dto.projectId,
      },
    });
  }

  async updateStatus(id: number, status: string, orgId: number) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id },
      include: { 
        project: { include: { org: { select: { id: true, name: true } } } },
        volunteer: { select: { id: true, name: true, lastName: true, email: true } }
      }
    });
    if (!enrollment) throw new NotFoundException('Inscripción no encontrada');

    // Verificar que la ONG es la dueña del proyecto
    if (enrollment.project.orgId !== orgId) {
      throw new ForbiddenException('No tienes permiso para actualizar esta inscripción');
    }

    const updated = await this.prisma.enrollment.update({
      where: { id },
      data: { status },
      include: {
        volunteer: { select: { id: true, name: true, lastName: true, email: true } },
        project: { select: { id: true, title: true } }
      }
    });

    // Si se marca como completado, crear certificado automáticamente
    if (status === 'completed') {
      await this.createCertificate(enrollment.volunteerId, enrollment.projectId, enrollment.project.orgId);
    }

    return updated;
  }

  private async createCertificate(volunteerId: number, projectId: number, orgId: number) {
    const volunteer = await this.prisma.volunteer.findUnique({ where: { id: volunteerId } });
    const project = await this.prisma.project.findUnique({ 
      where: { id: projectId },
      include: { org: { select: { name: true } } }
    });

    if (!volunteer || !project) return;

    await this.prisma.certificate.create({
      data: {
        title: `Certificado de Participación - ${project.title}`,
        description: `Por su participación en el proyecto "${project.title}" organizado por ${project.org.name}`,
        volunteerId,
        projectId,
        orgId,
      },
    });
  }
}