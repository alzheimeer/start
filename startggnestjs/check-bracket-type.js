const { PrismaClient } = require('@prisma/client');

async function checkBracketType() {
  const prisma = new PrismaClient();
  
  try {
    const event = await prisma.event.findUnique({
      where: { id: 'cmgpotzvo0002gszkm12l75eq' },
      select: {
        id: true,
        name: true,
        bracketType: true,
        type: true,
        status: true
      }
    });
    
    console.log('=== CONFIGURACIÓN DEL EVENTO ===');
    if (event) {
      console.log(`ID: ${event.id}`);
      console.log(`Nombre: ${event.name}`);
      console.log(`Bracket Type: ${event.bracketType}`);
      console.log(`Type: ${event.type}`);
      console.log(`Estado: ${event.status}`);
    } else {
      console.log('Evento no encontrado');
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkBracketType();