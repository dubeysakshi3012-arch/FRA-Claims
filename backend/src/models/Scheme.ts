import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  CreatedAt,
  UpdatedAt,
  HasMany
} from 'sequelize-typescript';
import { Recommendation } from './Recommendation';

@Table({
  tableName: 'schemes',
  timestamps: true
})
export class Scheme extends Model<Scheme> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id!: number;

  @Column(DataType.STRING(100))
  name!: string;

  @Column(DataType.STRING(20))
  code!: string;

  @Column(DataType.ENUM('Central', 'State', 'District', 'Local'))
  level!: string;

  @Column(DataType.STRING(50))
  department!: string;

  @Column(DataType.TEXT)
  description!: string;

  @Column(DataType.TEXT)
  objectives?: string;

  @Column(DataType.STRING(100))
  targetBeneficiaries?: string;

  @Column(DataType.DECIMAL(12, 2))
  budgetAllocated?: number;

  @Column(DataType.DECIMAL(12, 2))
  budgetUtilized?: number;

  @Column(DataType.DATE)
  startDate!: Date;

  @Column(DataType.DATE)
  endDate?: Date;

  @Column(DataType.STRING(20))
  status!: string; // 'Active', 'Inactive', 'Completed', 'Suspended'

  @Column(DataType.JSON)
  eligibilityCriteria?: any;

  @Column(DataType.JSON)
  benefits?: any;

  @Column(DataType.STRING(100))
  applicationProcess?: string;

  @Column(DataType.STRING(100))
  requiredDocuments?: string;

  @Column(DataType.STRING(100))
  contactInformation?: string;

  @Column(DataType.STRING(100))
  website?: string;

  @Column(DataType.JSON)
  coverage?: any; // States, districts, villages covered

  @Column(DataType.INTEGER)
  totalBeneficiaries?: number;

  @Column(DataType.INTEGER)
  activeBeneficiaries?: number;

  @Column(DataType.DECIMAL(5, 2))
  successRate?: number;

  @Column(DataType.JSON)
  performanceMetrics?: any;

  @Column(DataType.JSON)
  additionalData?: any;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;

  // Associations
  @HasMany(() => Recommendation)
  recommendations!: Recommendation[];
}
