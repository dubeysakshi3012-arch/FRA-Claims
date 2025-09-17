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
  ForeignKey,
  Index
} from 'sequelize-typescript';
import { Village } from './Village';
import { ClaimHolder } from './ClaimHolder';

@Table({
  tableName: 'fra_claims',
  timestamps: true
})
export class FRAClaim extends Model<FRAClaim> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id!: number;

  @ForeignKey(() => Village)
  @Column(DataType.INTEGER)
  villageId!: number;

  @ForeignKey(() => ClaimHolder)
  @Column(DataType.INTEGER)
  claimHolderId!: number;

  @Column(DataType.STRING(50))
  claimNumber!: string;

  @Column(DataType.ENUM('Individual', 'Community', 'CFR'))
  claimType!: string;

  @Column(DataType.STRING(20))
  status!: string; // 'Pending', 'Approved', 'Rejected', 'Under Review'

  @Column(DataType.DECIMAL(10, 2))
  claimedArea!: number;

  @Column(DataType.DECIMAL(10, 2))
  approvedArea?: number;

  @Column(DataType.DATE)
  claimDate!: Date;

  @Column(DataType.DATE)
  approvalDate?: Date;

  @Column(DataType.STRING(50))
  pattaNumber?: string;

  @Column(DataType.STRING(20))
  landType!: string; // 'Forest Land', 'Revenue Land', 'Common Land'

  @Column(DataType.STRING(100))
  landDescription?: string;

  @Column(DataType.JSON)
  coordinates?: any; // GeoJSON coordinates

  @Column(DataType.STRING(100))
  surveyNumber?: string;

  @Column(DataType.STRING(100))
  khataNumber?: string;

  @Column(DataType.STRING(100))
  plotNumber?: string;

  @Column(DataType.TEXT)
  remarks?: string;

  @Column(DataType.STRING(100))
  supportingDocuments?: string; // File paths

  @Column(DataType.JSON)
  verificationDetails?: any;

  @Column(DataType.STRING(50))
  verificationOfficer?: string;

  @Column(DataType.DATE)
  verificationDate?: Date;

  @Column(DataType.JSON)
  additionalData?: any;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;

  // Associations
  @BelongsTo(() => Village)
  village!: Village;

  @BelongsTo(() => ClaimHolder)
  claimHolder!: ClaimHolder;
}
