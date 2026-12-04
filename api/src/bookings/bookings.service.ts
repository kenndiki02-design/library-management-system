import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    const dateOnly = dto.date.includes('T')
      ? new Date(dto.date)
      : new Date(`${dto.date}T00:00:00.000Z`);
    const startTime = dto.startTime.includes(':') && dto.startTime.length <= 5
      ? new Date(`${dto.date}T${dto.startTime}:00.000Z`)
      : new Date(dto.startTime);
    const endTime = dto.endTime.includes(':') && dto.endTime.length <= 5
      ? new Date(`${dto.date}T${dto.endTime}:00.000Z`)
      : new Date(dto.endTime);

    if (
      Number.isNaN(dateOnly.getTime()) ||
      Number.isNaN(startTime.getTime()) ||
      Number.isNaN(endTime.getTime())
    ) {
      throw new BadRequestException('Invalid booking date or time');
    }
    if (endTime <= startTime) {
      throw new BadRequestException('endTime must be after startTime');
    }

    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date: dateOnly,
        status: { not: BookingStatus.CANCELLED },
        AND: [
          { startTime: { lt: endTime } },
          { endTime: { gt: startTime } },
        ],
      },
    });
    if (conflict) throw new ConflictException('This space is already booked for that time');

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: dateOnly,
        startTime,
        endTime,
      },
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async findOne(id: number) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
    if (!booking) throw new NotFoundException(`Booking ${id} not found`);
    return booking;
  }
}
