<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('users')) {
            Schema::create('users', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('email')->unique();
                $table->timestamp('email_verified_at')->nullable();
                $table->string('password');
                $table->string('role')->default('customer');
                $table->string('phone')->nullable();
                $table->text('address')->nullable();
                $table->rememberToken();
                $table->timestamps();
            });
        } else {
            Schema::table('users', function (Blueprint $table) {
                if (!Schema::hasColumn('users', 'role')) {
                    $table->string('role')->default('customer');
                }
                if (!Schema::hasColumn('users', 'phone')) {
                    $table->string('phone')->nullable();
                }
                if (!Schema::hasColumn('users', 'address')) {
                    $table->text('address')->nullable();
                }
            });
        }

        if (Schema::hasColumn('users', 'is_admin')) {
            DB::table('users')->where('is_admin', true)->update(['role' => 'admin']);
        }

        DB::table('users')
            ->where(function ($query) {
                $query->whereNull('role')->orWhere('role', '!=', 'admin');
            })
            ->update(['role' => 'customer']);

        Schema::withoutForeignKeyConstraints(function () {
            foreach (['pre_enrollments', 'students', 'visitors', 'courses', 'events'] as $table) {
                Schema::dropIfExists($table);
            }
        });

        if (Schema::hasTable('bookings') && Schema::hasColumn('bookings', 'visitor_id')) {
            Schema::withoutForeignKeyConstraints(function () {
                Schema::drop('bookings');
            });
        }

        if (!Schema::hasTable('courts')) {
            Schema::create('courts', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('surface');
                $table->decimal('hourly_rate', 10, 2);
                $table->string('status')->default('active');
                $table->time('opening_time')->default('09:00:00');
                $table->time('closing_time')->default('22:00:00');
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('bookings')) {
            Schema::create('bookings', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->foreignId('court_id')->constrained()->restrictOnDelete();
                $table->date('booking_date');
                $table->time('start_time');
                $table->time('end_time');
                $table->string('status')->default('pending');
                $table->decimal('total_amount', 10, 2);
                $table->string('payment_status')->default('unpaid');
                $table->unsignedSmallInteger('group_size')->default(1);
                $table->string('purpose')->nullable();
                $table->text('special_requirements')->nullable();
                $table->text('admin_feedback')->nullable();
                $table->timestamps();
                $table->index(['court_id', 'booking_date', 'start_time', 'end_time']);
            });
        } else {
            Schema::table('bookings', function (Blueprint $table) {
                if (!Schema::hasColumn('bookings', 'group_size')) {
                    $table->unsignedSmallInteger('group_size')->default(1);
                }
                if (!Schema::hasColumn('bookings', 'purpose')) {
                    $table->string('purpose')->nullable();
                }
                if (!Schema::hasColumn('bookings', 'special_requirements')) {
                    $table->text('special_requirements')->nullable();
                }
                if (!Schema::hasColumn('bookings', 'admin_feedback')) {
                    $table->text('admin_feedback')->nullable();
                }
            });
        }
    }

    public function down(): void
    {
        Schema::withoutForeignKeyConstraints(function () {
            Schema::dropIfExists('bookings');
            Schema::dropIfExists('courts');

            Schema::create('visitors', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('email')->unique();
                $table->string('phone');
                $table->text('address')->nullable();
                $table->timestamps();
            });

            Schema::create('students', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->string('email')->unique();
                $table->string('phone');
                $table->text('address');
                $table->date('date_of_birth');
                $table->string('guardian_name');
                $table->string('guardian_phone');
                $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
                $table->timestamps();
            });

            Schema::create('courses', function (Blueprint $table) {
                $table->id();
                $table->string('name');
                $table->text('description');
                $table->integer('duration_weeks');
                $table->decimal('fee', 10, 2);
                $table->integer('capacity');
                $table->date('start_date');
                $table->boolean('is_active')->default(true);
                $table->timestamps();
            });

            Schema::create('bookings', function (Blueprint $table) {
                $table->id();
                $table->foreignId('visitor_id')->constrained()->cascadeOnDelete();
                $table->date('visit_date');
                $table->time('visit_time');
                $table->integer('number_of_visitors');
                $table->text('purpose')->nullable();
                $table->enum('status', ['pending', 'confirmed', 'cancelled'])->default('pending');
                $table->text('notes')->nullable();
                $table->timestamps();
            });

            Schema::create('pre_enrollments', function (Blueprint $table) {
                $table->id();
                $table->foreignId('student_id')->constrained()->cascadeOnDelete();
                $table->foreignId('course_id')->constrained()->cascadeOnDelete();
                $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending');
                $table->text('documents_path')->nullable();
                $table->text('admin_notes')->nullable();
                $table->timestamps();
            });

            Schema::create('events', function (Blueprint $table) {
                $table->id();
                $table->timestamps();
            });
        });
    }
};
