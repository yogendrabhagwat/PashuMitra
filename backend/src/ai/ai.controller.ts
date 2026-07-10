import { Controller, Post, Body, UseGuards, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader, ApiBearerAuth } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { PredictWeightDto } from './dto/predict-weight.dto';
import { RecommendTreatmentDto } from './dto/recommend-treatment.dto';
import { TenantGuard } from '../common/guards/tenant.guard';
import { ActiveFarmId } from '../common/decorators/active-farm.decorator';

@ApiTags('AI Smart Services')
@ApiBearerAuth('JWT-auth')
@ApiHeader({
  name: 'X-Farm-ID',
  description: 'Active Farm UUID',
  required: true,
})
@UseGuards(TenantGuard)
@Controller('ai')
export class AiController {
  constructor(private aiService: AiService) {}

  @Post('predict-weight')
  @ApiOperation({ summary: 'AI body weight estimation and projected growth curves from photo scans' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Weight estimation and projected curves compiled' })
  async predictWeight(
    @ActiveFarmId() farmId: string,
    @Body() dto: PredictWeightDto,
  ) {
    return this.aiService.predictWeight(farmId, dto.animalId);
  }

  @Post('recommend-treatment')
  @ApiOperation({ summary: 'AI diagnostic suggestions and recommended treatment protocols' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Diagnostic suggestions returned' })
  async recommendTreatment(
    @Body() dto: RecommendTreatmentDto,
  ) {
    return this.aiService.recommendTreatment(dto.symptoms, dto.species);
  }
}
