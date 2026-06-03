import { CommonModule } from '@angular/common';
import { Component, inject, ElementRef, viewChild, effect, computed } from '@angular/core';
import { MockDataService } from '../../services/mock-data';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import * as d3 from 'd3';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-reports',
  imports: [CommonModule, MatIconModule, MatCardModule, MatButtonModule, RouterLink],
  template: `
    <div class="space-y-8 pb-12">
      @if (isAdmin()) {
        <!-- Header -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 class="text-2xl font-bold text-zinc-900">Analytics & Insights</h1>
            <p class="text-sm text-zinc-500 mt-1 font-medium italic">Data-driven strategy and workforce distribution metrics.</p>
          </div>
          <button class="px-4 py-2 text-sm font-semibold text-zinc-600 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors flex items-center gap-2 shadow-sm">
            <mat-icon class="!w-4 !h-4 !text-[18px]">download</mat-icon>
            Export Report
          </button>
        </div>

        <!-- Main Charts -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-px bg-zinc-200 border border-zinc-200 rounded-2xl overflow-hidden shadow-sm">
          <div class="p-8 md:p-10 bg-white">
            <div class="mb-8">
              <p class="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Workforce Allocation</p>
              <h3 class="text-xl font-bold text-zinc-900 leading-none">Employees per Department</h3>
            </div>
            <div #deptChart class="h-64 w-full"></div>
          </div>

          <div class="p-8 md:p-10 bg-white">
            <div class="mb-8">
              <p class="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Time Off Analysis</p>
              <h3 class="text-xl font-bold text-zinc-900 leading-none">Leave Distribution</h3>
            </div>
            <div #leaveChart class="h-64 w-full relative"></div>
          </div>
        </div>

        <!-- Metrics Grid -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
           @for (stat of stats(); track stat.label) {
             <div class="p-6 bg-white border border-zinc-200 rounded-xl shadow-sm hover:border-zinc-300 transition-colors group">
               <p class="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 group-hover:text-black transition-colors">{{stat.label}}</p>
               <h4 class="text-2xl font-bold text-zinc-900">{{stat.value}}</h4>
             </div>
           }
        </div>
      } @else {
        <!-- Restricted Access -->
        <div class="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
          <div class="w-20 h-20 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-400 mb-6 border border-zinc-200 shadow-inner">
             <mat-icon class="!w-8 !h-8 !text-[32px]">lock</mat-icon>
          </div>
          <h2 class="text-2xl font-bold text-zinc-900 tracking-tight mb-2">Restricted Access</h2>
          <p class="text-zinc-500 max-w-sm mx-auto text-sm leading-relaxed">
            This module contains sensitive organizational data. Please contact your system administrator if you believe you should have access to these reports.
          </p>
          <button routerLink="/" 
                  class="mt-8 px-8 py-2.5 rounded-lg bg-black text-white text-sm font-bold hover:bg-zinc-800 transition-all active:scale-95 shadow-lg shadow-black/10">
            Back to Dashboard
          </button>
        </div>
      }
    </div>
  `
})
export class Reports {
  dataService = inject(MockDataService);
  isAdmin = computed(() => this.dataService.isAdmin());
  deptChart = viewChild<ElementRef>('deptChart');
  leaveChart = viewChild<ElementRef>('leaveChart');

  stats = computed(() => [
    { label: 'Retention Rate', value: '98.4%' },
    { label: 'Capacity Index', value: '0.92' },
    { label: 'Growth Vector', value: '+12%' },
    { label: 'Sync Status', value: 'Optimal' }
  ]);

  constructor() {
    effect(() => {
      const deptEl = this.deptChart();
      const leaveEl = this.leaveChart();

      if (deptEl) this.renderDeptChart(deptEl.nativeElement);
      if (leaveEl) this.renderLeaveChart(leaveEl.nativeElement);
    });
  }

  private renderDeptChart(container: HTMLElement) {
    d3.select(container).selectAll('*').remove();

    const data = Array.from(d3.rollup(this.dataService.employees(), v => v.length, d => d.department))
      .map(([name, value]) => ({ name, value }));

    const width = container.clientWidth;
    const height = container.clientHeight;
    const margin = { top: 20, right: 20, bottom: 40, left: 40 };

    const svg = d3.select(container)
      .append('svg')
      .attr('width', width)
      .attr('height', height);

    const x = d3.scaleBand()
      .domain(data.map(d => d.name))
      .range([margin.left, width - margin.right])
      .padding(0.4);

    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.value) || 0])
      .nice()
      .range([height - margin.bottom, margin.top]);

    // X Axis
    svg.append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x))
      .call(g => g.select('.domain').remove())
      .call(g => g.selectAll('.tick line').remove())
      .selectAll('text')
      .attr('class', 'text-[8px] font-black uppercase tracking-widest text-zinc-400')
      .attr('dy', '15px');

    // Y Axis
    svg.append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(5))
      .call(g => g.select('.domain').remove())
      .call(g => g.selectAll('.tick line').attr('stroke', '#f4f4f5'))
      .selectAll('text')
      .attr('class', 'text-[8px] font-mono font-bold text-zinc-300');

    svg.selectAll('rect')
      .data(data)
      .join('rect')
      .attr('x', d => x(d.name)!)
      .attr('y', d => y(d.value))
      .attr('height', d => y(0) - y(d.value))
      .attr('width', x.bandwidth())
      .attr('fill', '#18181b')
      .attr('rx', 8);
  }

  private renderLeaveChart(container: HTMLElement) {
    d3.select(container).selectAll('*').remove();

    const data = Array.from(d3.rollup(this.dataService.leaveRequests(), v => v.length, d => d.type))
      .map(([name, value]) => ({ name, value }));

    const width = container.clientWidth;
    const height = container.clientHeight - 40;
    const radius = Math.min(width, height) / 2 - 10;

    const svg = d3.select(container)
      .append('svg')
      .attr('width', width)
      .attr('height', height + 40)
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2 + 10})`);

    const color = d3.scaleOrdinal()
      .domain(data.map(d => d.name))
      .range(['#18181b', '#3f3f46', '#71717a', '#a1a1aa', '#d4d4d8']);

    const pie = d3.pie<{ name: string; value: number }>().value(d => d.value).padAngle(0.05);
    const arc = d3.arc<d3.PieArcDatum<{ name: string; value: number }>>().innerRadius(radius * 0.7).outerRadius(radius).cornerRadius(10);

    svg.selectAll('path')
      .data(pie(data))
      .join('path')
      .attr('d', arc)
      .attr('fill', (d) => color(d.data.name) as string);

    // Legend
    const legend = d3.select(container).append('div')
      .attr('class', 'flex flex-wrap justify-center gap-6 mt-4');

    data.forEach(d => {
      const item = legend.append('div').attr('class', 'flex items-center gap-2');
      item.append('div')
        .attr('class', 'w-2 h-2 rounded-full')
        .style('background-color', color(d.name) as string);
      item.append('span')
        .attr('class', 'text-[9px] font-black uppercase tracking-widest text-zinc-400')
        .text(`${d.name} : ${d.value}`);
    });
  }
}
