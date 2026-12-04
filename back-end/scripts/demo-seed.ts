/**
 * Dados FICTÍCIOS para demonstrar o sistema localmente: uma barbearia completa
 * (serviços, horários, clientes e agenda dos próximos dias) mais outras lojas
 * para a área da plataforma. Nenhum nome, e-mail ou telefone é real.
 *
 *   cd back-end
 *   npx prisma migrate deploy
 *   npx tsx scripts/demo-seed.ts
 *
 * Pode ser executado várias vezes: apaga e recria só as lojas e contas de
 * demonstração. Por segurança, RECUSA rodar contra um banco que não seja local.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, type AccountStatus, type AppointmentStatus } from "@prisma/client";

const DEMO_PASSWORD = "demo12345";
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

const DEMO_SLUGS = ["barbearia-modelo", "salao-flor-de-lis", "studio-aurora", "espaco-zen"];
const DEMO_EMAILS = [
  "dono@example.com",
  "cliente@example.com",
  "flor@example.com",
  "aurora@example.com",
  "zen@example.com",
];

/** Impede, por construção, que este seed apague dados de produção. */
function assertLocalDatabase(): void {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Defina DATABASE_URL (veja back-end/.env.example).");
  const { hostname } = new URL(url);
  if (!LOCAL_HOSTS.has(hostname)) {
    throw new Error(`Recusado: o seed de demonstração só roda em banco local (host atual: ${hostname}).`);
  }
}

/** `date` às `HH:MM`, no fuso do servidor, como a API calcula os horários. */
function at(date: Date, time: string): Date {
  const [hours, minutes] = time.split(":").map(Number);
  const d = new Date(date);
  d.setHours(hours, minutes, 0, 0);
  return d;
}

/** Os próximos `count` dias de funcionamento (segunda a sábado), a partir de hoje. */
function nextOpenDays(count: number): Date[] {
  const days: Date[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  while (days.length < count) {
    if (cursor.getDay() !== 0) days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

const CUSTOMERS = [
  { name: "Ana Souza", email: "ana.souza@example.com" },
  { name: "Bruno Lima", email: "bruno.lima@example.com" },
  { name: "Carla Mendes", email: null },
  { name: "Diego Alves", email: "diego.alves@example.com" },
  { name: "Elisa Prado", email: null },
  { name: "Fábio Rocha", email: "fabio.rocha@example.com" },
  { name: "Gabriela Nunes", email: "gabriela.nunes@example.com" },
  { name: "Henrique Dias", email: null },
  { name: "Isabela Torres", email: "isabela.torres@example.com" },
  { name: "João Pedro Ramos", email: "joao.ramos@example.com" },
  { name: "Larissa Costa", email: null },
  { name: "Marcos Vieira", email: "marcos.vieira@example.com" },
];

/** Horários de cada dia: [início, índice do serviço]. A ordem respeita a duração de cada serviço. */
const DAY_PLAN: [string, number][] = [
  ["09:00", 0],
  ["09:30", 1],
  ["10:00", 2],
  ["11:00", 3],
  ["14:00", 0],
  ["14:30", 1],
  ["15:30", 2],
  ["17:00", 0],
];

async function main(): Promise<void> {
  assertLocalDatabase();
  const prisma = new PrismaClient();
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // Limpa só o que este script cria (a exclusão da loja leva clientes, serviços e agenda junto).
  await prisma.establishment.deleteMany({ where: { slug: { in: DEMO_SLUGS } } });
  await prisma.user.deleteMany({ where: { email: { in: DEMO_EMAILS } } });

  // ------------------------------------------------------------------ Barbearia Modelo
  const barbearia = await prisma.establishment.create({
    data: {
      name: "Barbearia Modelo",
      slug: "barbearia-modelo",
      primaryColor: "#B45309",
      phone: "11900000000",
      businessHours: {
        create: [
          ...[1, 2, 3, 4, 5].flatMap((dayOfWeek) => [
            { dayOfWeek, startTime: "09:00", endTime: "12:00" },
            { dayOfWeek, startTime: "13:00", endTime: "19:00" },
          ]),
          { dayOfWeek: 6, startTime: "09:00", endTime: "14:00" },
        ],
      },
    },
  });

  await prisma.user.create({
    data: {
      email: "dono@example.com",
      name: "Dono Demo",
      passwordHash,
      role: "ADMIN",
      status: "ACTIVE",
      establishmentId: barbearia.id,
    },
  });

  const services = await Promise.all(
    [
      { name: "Corte masculino", durationMinutes: 30, priceCents: 4500 },
      { name: "Barba", durationMinutes: 30, priceCents: 3500 },
      { name: "Corte + barba", durationMinutes: 60, priceCents: 7500 },
      { name: "Sobrancelha", durationMinutes: 15, priceCents: 2000 },
    ].map((data) => prisma.service.create({ data: { ...data, establishmentId: barbearia.id } }))
  );

  // Cadastros feitos pelo dono (sem e-mail) e contas criadas pelo próprio cliente.
  const customers = await Promise.all(
    CUSTOMERS.map((c, index) =>
      prisma.customer.create({
        data: {
          establishmentId: barbearia.id,
          name: c.name,
          email: c.email,
          phone: `119000000${String(index + 1).padStart(2, "0")}`,
        },
      })
    )
  );

  // A conta usada para testar a página pública como cliente.
  const clienteDemo = await prisma.customer.create({
    data: {
      establishmentId: barbearia.id,
      name: "Cliente Demo",
      email: "cliente@example.com",
      phone: "11900000099",
      passwordHash,
    },
  });

  // Agenda dos próximos dias de funcionamento.
  const days = nextOpenDays(5);
  const now = new Date();
  const appointments: {
    establishmentId: string;
    customerId: string;
    serviceId: string;
    startsAt: Date;
    endsAt: Date;
    status: AppointmentStatus;
  }[] = [];

  days.forEach((day, dayIndex) => {
    const saturday = day.getDay() === 6;
    DAY_PLAN.forEach(([time, serviceIndex], slotIndex) => {
      // Sábado só tem manhã, e deixamos alguns horários livres para o cliente escolher.
      if (saturday && time >= "13:00") return;
      if ((dayIndex + slotIndex) % 3 === 2) return;

      const service = services[serviceIndex];
      const startsAt = at(day, time);
      const endsAt = new Date(startsAt.getTime() + service.durationMinutes * 60 * 1000);
      const customer = customers[(dayIndex * 3 + slotIndex) % customers.length];
      const status: AppointmentStatus =
        endsAt < now ? "COMPLETED" : dayIndex === 1 && slotIndex === 3 ? "CANCELLED" : "CONFIRMED";

      appointments.push({
        establishmentId: barbearia.id,
        customerId: customer.id,
        serviceId: service.id,
        startsAt,
        endsAt,
        status,
      });
    });
  });
  // Um horário do cliente de demonstração, para ver e cancelar em "Meus horários".
  const proprio = days.find((day, index) => index >= 1 && day.getDay() !== 6) ?? days[1];
  const corte = services[0];
  appointments.push({
    establishmentId: barbearia.id,
    customerId: clienteDemo.id,
    serviceId: corte.id,
    startsAt: at(proprio, "13:00"),
    endsAt: at(proprio, "13:30"),
    status: "CONFIRMED",
  });
  await prisma.appointment.createMany({ data: appointments });

  // Uma folga já marcada no calendário (aparece como horário indisponível).
  const folgaDia = days[Math.min(3, days.length - 1)];
  if (folgaDia.getDay() !== 6) {
    await prisma.blockedSlot.create({
      data: {
        establishmentId: barbearia.id,
        startsAt: at(folgaDia, "16:00"),
        endsAt: at(folgaDia, "18:00"),
        reason: "Curso de atualização",
      },
    });
  }

  // ------------------------------------------------------------------ Outras lojas (área da plataforma)
  const others: { name: string; slug: string; email: string; owner: string; status: AccountStatus }[] = [
    { name: "Salão Flor de Lis", slug: "salao-flor-de-lis", email: "flor@example.com", owner: "Dona Flor", status: "ACTIVE" },
    { name: "Studio Aurora", slug: "studio-aurora", email: "aurora@example.com", owner: "Aurora Demo", status: "PENDING" },
    { name: "Espaço Zen", slug: "espaco-zen", email: "zen@example.com", owner: "Zen Demo", status: "BLOCKED" },
  ];
  for (const o of others) {
    const establishment = await prisma.establishment.create({
      data: {
        name: o.name,
        slug: o.slug,
        phone: "11900000001",
        businessHours: { create: [1, 2, 3, 4, 5].map((dayOfWeek) => ({ dayOfWeek, startTime: "09:00", endTime: "18:00" })) },
        services: { create: [{ name: "Atendimento", durationMinutes: 60, priceCents: 9000 }] },
      },
    });
    await prisma.user.create({
      data: { email: o.email, name: o.owner, passwordHash, role: "ADMIN", status: o.status, establishmentId: establishment.id },
    });
  }
  const flor = await prisma.establishment.findUniqueOrThrow({ where: { slug: "salao-flor-de-lis" } });
  await prisma.customer.createMany({
    data: [
      { establishmentId: flor.id, name: "Patrícia Gomes", phone: "11900000051", email: "patricia.gomes@example.com" },
      { establishmentId: flor.id, name: "Renata Farias", phone: "11900000052", email: null },
    ],
  });

  console.log("Dados de demonstração criados (todos fictícios).\n");
  console.log("  Dono da barbearia : dono@example.com    / " + DEMO_PASSWORD + "   -> /login");
  console.log("  Cliente           : cliente@example.com / " + DEMO_PASSWORD + "   -> /barbearia-modelo");
  console.log(`  Agenda            : ${appointments.length} agendamentos nos próximos ${days.length} dias de funcionamento`);
  await prisma.$disconnect();
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
