const { PrismaClient } = require('@prisma/client');

async function updateBracketType() {
  const prisma = new PrismaClient();
  
  try {
    console.log('=== ANTES DE LA ACTUALIZACIÓN ===');
    const eventBefore = await prisma.event.findUnique({
      where: { id: 'cmgpotzvo0002gszkm12l75eq' },
      select: {
        id: true,
        name: true,
        bracketType: true,
        type: true
      }
    });
    
    if (eventBefore) {
      console.log(`Nombre: ${eventBefore.name}`);
      console.log(`Bracket Type: ${eventBefore.bracketType}`);
      console.log(`Type: ${eventBefore.type}`);
    }
    
    // Actualizar el bracketType
    const updatedEvent = await prisma.event.update({
      where: { id: 'cmgpotzvo0002gszkm12l75eq' },
      data: {
        bracketType: 'DOUBLE_ELIMINATION'
      },
      select: {
        id: true,
        name: true,
        bracketType: true,
        type: true
      }
    });
    
    console.log('\n=== DESPUÉS DE LA ACTUALIZACIÓN ===');
    console.log(`Nombre: ${updatedEvent.name}`);
    console.log(`Bracket Type: ${updatedEvent.bracketType}`);
    console.log(`Type: ${updatedEvent.type}`);
    
    console.log('\n✅ Evento actualizado correctamente!');
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateBracketType();