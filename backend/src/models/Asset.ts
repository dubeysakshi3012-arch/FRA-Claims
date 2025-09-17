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

@Table({
  tableName: 'assets',
  timestamps: true
})
export class Asset extends Model<Asset> {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.INTEGER)
  id!: number;

  @ForeignKey(() => Village)
  @Column(DataType.INTEGER)
  villageId!: number;

  @Column(DataType.STRING(50))
  assetType!: string; // 'Agricultural Land', 'Forest', 'Water Body', 'Road', 'Building', 'Infrastructure'

  @Column(DataType.STRING(100))
  assetName!: string;

  @Column(DataType.TEXT)
  description?: string;

  @Column(DataType.DECIMAL(10, 2))
  area!: number;

  @Column(DataType.STRING(20))
  unit!: string; // 'hectares', 'square meters', 'kilometers'

  @Column(DataType.DECIMAL(10, 6))
  latitude!: number;

  @Column(DataType.DECIMAL(10, 6))
  longitude!: number;

  // PostGIS geometry column - commented out as PostGIS is not installed
  // @Column(DataType.GEOMETRY('POLYGON'))
  // @Index
  // geometry!: any;

  @Column(DataType.STRING(20))
  condition!: string; // 'Good', 'Fair', 'Poor', 'Critical'

  @Column(DataType.STRING(20))
  ownership!: string; // 'Individual', 'Community', 'Government', 'Private'

  @Column(DataType.STRING(100))
  ownerName?: string;

  @Column(DataType.STRING(20))
  maintenanceStatus?: string; // 'Well Maintained', 'Requires Maintenance', 'Critical'

  @Column(DataType.DATE)
  lastMaintenanceDate?: Date;

  @Column(DataType.DATE)
  nextMaintenanceDate?: Date;

  @Column(DataType.STRING(100))
  satelliteImagePath?: string;

  @Column(DataType.STRING(100))
  groundPhotoPath?: string;

  @Column(DataType.JSON)
  aiAnalysisResults?: any;

  @Column(DataType.DECIMAL(5, 2))
  confidenceScore?: number; // AI confidence score (0-100)

  @Column(DataType.STRING(50))
  detectionMethod?: string; // 'Satellite', 'Ground Survey', 'AI Detection'

  @Column(DataType.DATE)
  detectionDate!: Date;

  @Column(DataType.STRING(50))
  detectedBy?: string; // System or user who detected/created this asset

  @Column(DataType.JSON)
  metadata?: any;

  @Column(DataType.BOOLEAN)
  isVerified!: boolean;

  @Column(DataType.STRING(50))
  verifiedBy?: string;

  @Column(DataType.DATE)
  verifiedDate?: Date;

  @Column(DataType.JSON)
  additionalData?: any;

  @CreatedAt
  createdAt!: Date;

  @UpdatedAt
  updatedAt!: Date;

  // Associations
  @BelongsTo(() => Village)
  village!: Village;
}
