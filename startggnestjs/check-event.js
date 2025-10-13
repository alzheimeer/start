const { PrismaClient } = require('@prisma/client');

async function checkEvent() {
  const prisma = new PrismaClient();
  
  try {
    const event = await prisma.event.findUnique({
      where: { id: 'cmgpesmy80003lfmnm22nzlbu' },
      include: {
        participants: {
          include: {
            participant: {
              include: {
                user: true
              }
            }
          }
        },
        phases: {
          include: {
            groups: {
              include: {
                sets: true
              }
            }
          }
        }
      }
    });
    
    console.log('=== EVENTO ===');
    if (event) {
      console.log(`ID: ${event.id}`);
      console.log(`Nombre: ${event.name}`);
      console.log(`Estado: ${event.status}`);
      console.log(`Participantes: ${event.participants.length}`);
      console.log(`Fases: ${event.phases.length}`);
      
      console.log('\n=== PARTICIPANTES ===');
      event.participants.forEach((p, i) => {
        console.log(`${i + 1}. ${p.participant.user.username} (${p.participant.user.firstName} ${p.participant.user.lastName})`);
      });
      
      console.log('\n=== FASES ===');
      event.phases.forEach((phase, i) => {
        console.log(`Fase ${i + 1}: ${phase.name} - Grupos: ${phase.groups.length}`);
        phase.groups.forEach((group, j) => {
          console.log(`  Grupo ${j + 1}: ${group.sets.length} sets`);
        });
      });
    } else {
      console.log('Evento no encontrado');
    }
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkEvent();