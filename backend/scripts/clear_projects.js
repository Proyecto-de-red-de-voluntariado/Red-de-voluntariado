const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Buscando proyectos...');
  const projects = await prisma.project.findMany();
  console.log(`Proyectos encontrados: ${projects.length}`);

  for (const p of projects) {
    console.log(`Borrando dependencias del proyecto ${p.id} - ${p.title}`);
    // Borrar certificados asociados
    await prisma.certificate.deleteMany({ where: { projectId: p.id } });
    // Borrar inscripciones asociadas
    await prisma.enrollment.deleteMany({ where: { projectId: p.id } });
    // Borrar el proyecto
    await prisma.project.delete({ where: { id: p.id } });
    console.log(`Proyecto ${p.id} eliminado`);
  }

  console.log('Operación finalizada.');
}

main()
  .catch((e) => {
    console.error('Error durante la limpieza:', e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
