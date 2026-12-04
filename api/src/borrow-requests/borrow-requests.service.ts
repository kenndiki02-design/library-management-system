import { Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const DEFAULT_FINE_RATE_PER_DAY = 1;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    return this.prisma.borrowRequest.create({
      data: { userId, bookId: dto.bookId, dueDate },
      include: { book: true, user: { select: { id: true, name: true, email: true } } },
    });
  }

  findAll(userId?: number) {
    return this.prisma.borrowRequest.findMany({
      where: userId ? { userId } : undefined,
      orderBy: { requestedAt: 'desc' },
      include: { book: true, user: { select: { id: true, name: true, email: true } } },
    });
  }

  async findOne(id: number) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: { book: true, user: { select: { id: true, name: true, email: true } } },
    });
    if (!request) throw new NotFoundException(`Borrow request ${id} not found`);
    return request;
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    const existing = await this.findOne(id);
    const data: Prisma.BorrowRequestUpdateInput = { status: dto.status };

    if (dto.dueDate) data.dueDate = new Date(dto.dueDate);

    if (dto.status === BorrowStatus.RETURNED) {
      const returnedAt = dto.returnedAt ? new Date(dto.returnedAt) : new Date();
      data.returnedAt = returnedAt;
      const dueDate = dto.dueDate ? new Date(dto.dueDate) : existing.dueDate;
      data.fineAmount = dueDate
        ? calculateFine(dueDate, returnedAt, DEFAULT_FINE_RATE_PER_DAY)
        : 0;
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data,
      include: { book: true, user: { select: { id: true, name: true, email: true } } },
    });
  }
}
