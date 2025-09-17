import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  CreatedAt,
  UpdatedAt,
  BelongsTo,
  ForeignKey
} from 'sequelize-typescript';
import { Village } from './Village';
import { Scheme } from './Scheme';

@Table({
  tableName: 'recommendations',
  timestamps: true
})
export class Recommendation extends Model<Recommendation> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id!: number;

  @ForeignKey(() => Village)
  @Column(DataType.INTEGER)
  villageId!: number;

  @ForeignKey(() => Scheme)
  @Column(DataType.INTEGER)
  schemeId!: number;

  @Column(DataType.STRING(20))
  priority!: string; // 'High', 'Medium', 'Low'

  @Column(DataType.DECIMAL(5, 2))
  confidenceScore!: number; // 0-100

  @Column(DataType.TEXT)
  reasoning!: string;

  @Column(DataType.JSON)
  criteriaMatched?: any;

  @Column(DataType.INTEGER)
  estimatedBeneficiaries?: number;

  @Column(DataType.DECIMAL(12, 2))
  estimatedCost?: number;

  @Column(DataType.DECIMAL(12, 2))
  expectedImpact?: number;

  @Column(DataType.STRING(20))
  status!: string; // 'Pending', 'Approved', 'Rejected', 'Implemented'

  @Column(DataType.DATE)
  recommendedDate!: Date;

  @Column(DataType.DATE)
  reviewDate?: Date;

  @Column(DataType.STRING(100))
  reviewedBy?: string;

  @Column(DataType.TEXT)
  reviewComments?: string;

  @Column(DataType.DATE)
  implementationDate?: Date;

  @Column(DataType.STRING(100))
  implementedBy?: string;

  @Column(DataType.TEXT)
  implementationNotes?: string;

  @Column(DataType.JSON)
  performanceMetrics?: any;

  @Column(DataType.JSON)
  additionalData?: any;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;

  // Associations
  @BelongsTo(() => Village)
  village!: Village;

  @BelongsTo(() => Scheme)
  scheme!: Scheme;
}
