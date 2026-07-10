import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getDashboardData(farmId: string, role: string, userId: string) {
    if (role === 'SUPER_ADMIN' || role === 'ADMIN') {
      return this.getPlatformDashboard();
    }

    switch (role) {
      case 'FARM_OWNER':
        return this.getOwnerDashboard(farmId);
      case 'FARM_MANAGER':
        return this.getManagerDashboard(farmId);
      case 'VETERINARIAN':
        return this.getVetDashboard(farmId);
      case 'WORKER':
        return this.getWorkerDashboard(farmId);
      default:
        throw new ForbiddenException('Invalid role permissions for dashboard view');
    }
  }

  // 1. Platform-wide Super Admin Dashboard
  private async getPlatformDashboard() {
    const totalFarms = await this.prisma.farm.count({ where: { deletedAt: null } });
    const totalUsers = await this.prisma.user.count({ where: { deletedAt: null } });
    const totalAnimals = await this.prisma.animal.count({ where: { deletedAt: null } });

    // Load recent platform activity (audit logs)
    const recentAuditLogs = await this.prisma.auditLog.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        farm: { select: { name: true } },
      },
    });

    // Mock platform subscription cashflow summary
    const platformFinance = {
      monthlyRevenue: 2450.00,
      activeSubscriptions: totalFarms,
    };

    return {
      type: 'SUPER_ADMIN',
      stats: {
        totalFarms,
        totalUsers,
        totalAnimals,
        monthlyRevenue: platformFinance.monthlyRevenue,
      },
      recentLogs: recentAuditLogs.map((log) => ({
        id: log.id,
        action: log.action,
        user: log.user ? `${log.user.firstName} ${log.user.lastName}` : 'System',
        farm: log.farm ? log.farm.name : 'Platform',
        createdAt: log.createdAt,
      })),
    };
  }

  // 2. Farm Owner Dashboard (Full operations, financials, demographics)
  private async getOwnerDashboard(farmId: string) {
    const totalAnimals = await this.prisma.animal.count({ where: { farmId, deletedAt: null } });
    const sickAnimals = await this.prisma.healthRecord.count({ where: { farmId, status: 'UNDER_TREATMENT' } });
    const activePregnancies = await this.prisma.pregnancyRecord.count({ where: { farmId, status: 'IN_PROGRESS' } });
    
    // Low Inventory count
    const lowInventoryCount = await this.getLowInventoryCount(farmId);

    // Dynamic Census by Species
    const speciesCensus = await this.prisma.animal.groupBy({
      by: ['species'],
      where: { farmId, deletedAt: null },
      _count: true,
    });

    // Financial Transaction Summary (Last 6 Months)
    const financialSummary = await this.getFinancialSummary(farmId);

    // Alerts
    const alerts = await this.getFarmAlerts(farmId);

    return {
      type: 'FARM_OWNER',
      stats: {
        totalAnimals,
        sickAnimals,
        activePregnancies,
        lowInventoryCount,
      },
      speciesCensus: speciesCensus.map(item => ({
        species: item.species,
        count: item._count,
      })),
      financials: financialSummary,
      alerts,
    };
  }

  // 3. Farm Manager Dashboard (Focus on inventory, logistics, tasks, cash flow)
  private async getManagerDashboard(farmId: string) {
    const totalAnimals = await this.prisma.animal.count({ where: { farmId, deletedAt: null } });
    const lowInventoryCount = await this.getLowInventoryCount(farmId);
    
    // Recent inventory items
    const inventoryList = await this.prisma.inventoryItem.findMany({
      where: { farmId },
      take: 5,
      orderBy: { quantity: 'asc' },
    });

    // Financial summary
    const financialSummary = await this.getFinancialSummary(farmId);

    // Alerts
    const alerts = await this.getFarmAlerts(farmId);

    return {
      type: 'FARM_MANAGER',
      stats: {
        totalAnimals,
        lowInventoryCount,
      },
      lowInventoryItems: inventoryList.map(item => ({
        id: item.id,
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        unit: item.unit,
        reorderLevel: item.reorderLevel,
      })),
      financials: financialSummary,
      alerts,
    };
  }

  // 4. Veterinarian Dashboard (Focus on health cases, vaccinations, pregnancy, births)
  private async getVetDashboard(farmId: string) {
    const totalAnimals = await this.prisma.animal.count({ where: { farmId, deletedAt: null } });
    const sickAnimals = await this.prisma.healthRecord.count({ where: { farmId, status: 'UNDER_TREATMENT' } });
    const activePregnancies = await this.prisma.pregnancyRecord.count({ where: { farmId, status: 'IN_PROGRESS' } });

    // Active health treatments
    const activeTreatments = await this.prisma.healthRecord.findMany({
      where: { farmId, status: 'UNDER_TREATMENT' },
      take: 5,
      orderBy: { diagnosedAt: 'desc' },
      include: {
        animal: { select: { earTag: true, name: true, species: true } },
      },
    });

    // Alerts specifically for health, pregnancy, births
    const alerts = await this.getFarmAlerts(farmId);

    return {
      type: 'VETERINARIAN',
      stats: {
        totalAnimals,
        sickAnimals,
        activePregnancies,
      },
      activeTreatments: activeTreatments.map(record => ({
        id: record.id,
        earTag: record.animal.earTag,
        name: record.animal.name,
        species: record.animal.species,
        symptoms: record.symptoms,
        diagnosis: record.diagnosis,
        treatment: record.treatment,
        diagnosedAt: record.diagnosedAt,
      })),
      alerts: alerts.filter(a => ['HEALTH_ALERT', 'PREGNANCY_DUE'].includes(a.type)),
    };
  }

  // 5. Worker Dashboard (Focus on basic tasks, low stock, due vaccines)
  private async getWorkerDashboard(farmId: string) {
    const totalAnimals = await this.prisma.animal.count({ where: { farmId, deletedAt: null } });
    const lowInventoryCount = await this.getLowInventoryCount(farmId);

    // Alerts
    const alerts = await this.getFarmAlerts(farmId);

    // Worker tasks (Simple checklist mockup based on upcoming vaccine/pregnancy deadlines)
    const tasks = alerts.map((a, index) => ({
      id: `task-${index}`,
      title: a.title,
      description: a.message,
      dueDate: a.createdAt,
      completed: false,
    }));

    return {
      type: 'WORKER',
      stats: {
        totalAnimals,
        lowInventoryCount,
      },
      tasks,
      alerts: alerts.filter(a => ['HEALTH_ALERT', 'INVENTORY_LOW'].includes(a.type)),
    };
  }

  // Common aggregation helpers
  private async getLowInventoryCount(farmId: string): Promise<number> {
    const items = await this.prisma.inventoryItem.findMany({
      where: { farmId },
    });
    return items.filter(item => Number(item.quantity) <= Number(item.reorderLevel)).length;
  }

  private async getFinancialSummary(farmId: string) {
    const transactions = await this.prisma.financialTransaction.findMany({
      where: { farmId },
      orderBy: { transactionDate: 'desc' },
      take: 50,
    });

    // Group income and expenses
    let totalIncome = 0;
    let totalExpense = 0;
    
    // Monthly aggregations (mock/calculated chart array)
    const monthlySummaryMap: { [key: string]: { income: number; expense: number } } = {};

    transactions.forEach(t => {
      const amount = Number(t.amount);
      const date = new Date(t.transactionDate);
      const monthYear = date.toLocaleString('default', { month: 'short', year: '2-digit' });

      if (!monthlySummaryMap[monthYear]) {
        monthlySummaryMap[monthYear] = { income: 0, expense: 0 };
      }

      if (t.type === 'INCOME') {
        totalIncome += amount;
        monthlySummaryMap[monthYear].income += amount;
      } else {
        totalExpense += amount;
        monthlySummaryMap[monthYear].expense += amount;
      }
    });

    const chartData = Object.keys(monthlySummaryMap).map(month => ({
      name: month,
      Income: monthlySummaryMap[month].income,
      Expense: monthlySummaryMap[month].expense,
    })).reverse().slice(0, 6);

    return {
      totalIncome,
      totalExpense,
      netProfit: totalIncome - totalExpense,
      chartData,
    };
  }

  private async getFarmAlerts(farmId: string) {
    const alerts: Array<{ title: string; message: string; type: string; createdAt: Date }> = [];

    // 1. Low Inventory check
    const lowStockItems = await this.prisma.inventoryItem.findMany({
      where: { farmId },
    });
    lowStockItems.forEach(item => {
      if (Number(item.quantity) <= Number(item.reorderLevel)) {
        alerts.push({
          title: 'Low Stock Alert',
          message: `${item.name} is running low (${item.quantity} ${item.unit} left). Reorder threshold is ${item.reorderLevel} ${item.unit}.`,
          type: 'INVENTORY_LOW',
          createdAt: new Date(),
        });
      }
    });

    // 2. Health cases under treatment
    const healthCases = await this.prisma.healthRecord.findMany({
      where: { farmId, status: 'UNDER_TREATMENT' },
      include: { animal: { select: { earTag: true } } },
    });
    healthCases.forEach(c => {
      alerts.push({
        title: 'Active Health Case',
        message: `Animal ${c.animal.earTag} is currently under treatment for ${c.diagnosis}.`,
        type: 'HEALTH_ALERT',
        createdAt: c.diagnosedAt,
      });
    });

    // 3. Upcoming Vaccinations (Due within next 7 days)
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const dueVaccines = await this.prisma.vaccination.findMany({
      where: {
        farmId,
        dueDate: {
          gte: new Date(),
          lte: nextWeek,
        },
      },
      include: { animal: { select: { earTag: true } } },
    });
    dueVaccines.forEach(v => {
      alerts.push({
        title: 'Vaccination Due',
        message: `Vaccine ${v.vaccineName} is due for animal ${v.animal.earTag} on ${v.dueDate?.toLocaleDateString()}.`,
        type: 'TASK_DUE',
        createdAt: new Date(),
      });
    });

    // 4. Pregnancy Alerts (Expected birth within 14 days)
    const nextFortnight = new Date();
    nextFortnight.setDate(nextFortnight.getDate() + 14);
    const pregnancies = await this.prisma.pregnancyRecord.findMany({
      where: {
        farmId,
        status: 'IN_PROGRESS',
        expectedBirthDate: {
          gte: new Date(),
          lte: nextFortnight,
        },
      },
      include: { animal: { select: { earTag: true } } },
    });
    pregnancies.forEach(p => {
      alerts.push({
        title: 'Pregnancy Due (Birth Approaching)',
        message: `Animal ${p.animal.earTag} is expected to birth on ${p.expectedBirthDate.toLocaleDateString()}.`,
        type: 'PREGNANCY_DUE',
        createdAt: new Date(),
      });
    });

    return alerts;
  }
}
