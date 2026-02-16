
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { HousePlan, Floor, Room } from '../types';

interface Props {
  plan: HousePlan;
  activeFloorLevel: number;
}

const BlueprintView: React.FC<Props> = ({ plan, activeFloorLevel }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const floor = plan.floors.find(f => f.level === activeFloorLevel) || plan.floors[0];
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`);

    const margin = 50;
    const chartWidth = width - margin * 2;
    const chartHeight = height - margin * 2;

    const xScale = d3.scaleLinear()
      .domain([0, plan.totalWidth])
      .range([margin, chartWidth + margin]);

    const yScale = d3.scaleLinear()
      .domain([0, plan.totalHeight])
      .range([margin, chartHeight + margin]);

    // Blue-tinted Grid
    const gGrid = svg.append("g").attr("class", "grid-lines").attr("opacity", 0.05);
    for (let i = 0; i <= plan.totalWidth; i += 2) {
      gGrid.append("line")
        .attr("x1", xScale(i)).attr("y1", margin)
        .attr("x2", xScale(i)).attr("y2", chartHeight + margin)
        .attr("stroke", "#2563eb");
    }
    for (let i = 0; i <= plan.totalHeight; i += 2) {
      gGrid.append("line")
        .attr("x1", margin).attr("y1", yScale(i))
        .attr("x2", chartWidth + margin).attr("y2", yScale(i))
        .attr("stroke", "#2563eb");
    }

    // Outer Wall (Heavy)
    svg.append("rect")
      .attr("x", xScale(0))
      .attr("y", yScale(0))
      .attr("width", xScale(plan.totalWidth) - xScale(0))
      .attr("height", yScale(plan.totalHeight) - yScale(0))
      .attr("fill", "none")
      .attr("stroke", "#0f172a")
      .attr("stroke-width", 6);

    // Rooms
    const roomGroups = svg.selectAll(".room")
      .data(floor.rooms)
      .enter()
      .append("g")
      .attr("class", "room")
      .style("cursor", "crosshair");

    roomGroups.append("rect")
      .attr("x", d => xScale(d.x))
      .attr("y", d => yScale(d.y))
      .attr("width", d => xScale(d.width) - xScale(0))
      .attr("height", d => yScale(d.height) - yScale(0))
      .attr("fill", d => {
        switch(d.type) {
          case 'bedroom': return 'rgba(37, 99, 235, 0.05)';
          case 'bathroom': return 'rgba(16, 185, 129, 0.05)';
          case 'kitchen': return 'rgba(245, 158, 11, 0.05)';
          case 'garage': return 'rgba(100, 116, 139, 0.1)';
          case 'living': return 'rgba(139, 92, 246, 0.05)';
          default: return '#ffffff';
        }
      })
      .attr("stroke", "#334155")
      .attr("stroke-width", 2.5);

    // Hatch for wet areas
    roomGroups.filter(d => d.type === 'bathroom' || d.type === 'kitchen')
      .append("rect")
      .attr("x", d => xScale(d.x))
      .attr("y", d => yScale(d.y))
      .attr("width", d => xScale(d.width) - xScale(0))
      .attr("height", d => yScale(d.height) - yScale(0))
      .attr("fill", "url(#hatch)")
      .attr("opacity", 0.2);

    // Define hatch pattern
    const defs = svg.append("defs");
    defs.append("pattern")
      .attr("id", "hatch")
      .attr("patternUnits", "userSpaceOnUse")
      .attr("width", 8)
      .attr("height", 8)
      .attr("patternTransform", "rotate(45)")
      .append("line")
      .attr("x1", 0).attr("y1", 0).attr("x2", 0).attr("y2", 8)
      .attr("stroke", "#94a3b8")
      .attr("stroke-width", 1);

    // Labels
    roomGroups.append("text")
      .attr("x", d => xScale(d.x + d.width / 2))
      .attr("y", d => yScale(d.y + d.height / 2))
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("font-size", "11px")
      .attr("font-weight", "bold")
      .attr("fill", "#0f172a")
      .text(d => d.name.toUpperCase());

    roomGroups.append("text")
      .attr("x", d => xScale(d.x + d.width / 2))
      .attr("y", d => yScale(d.y + d.height / 2) + 14)
      .attr("text-anchor", "middle")
      .attr("font-size", "9px")
      .attr("fill", "#64748b")
      .text(d => `${d.width}m x ${d.height}m`);

    // Master Dimensions
    svg.append("text")
      .attr("x", xScale(plan.totalWidth / 2))
      .attr("y", margin - 20)
      .attr("text-anchor", "middle")
      .attr("font-size", "14px")
      .attr("font-weight", "800")
      .text(`${plan.totalWidth}m OVERALL WIDTH`);

  }, [plan, activeFloorLevel]);

  return (
    <div ref={containerRef} className="w-full h-full min-h-[500px] bg-[#fdfdfd] rounded-xl border-2 border-slate-900 shadow-[8px_8px_0px_0px_rgba(15,23,42,0.1)] relative">
      <svg ref={svgRef} className="w-full h-full"></svg>
      <div className="absolute top-4 left-4 flex gap-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        <div className="flex items-center gap-1"><span className="w-2 h-2 border border-slate-900"></span> Technical View</div>
        <div className="flex items-center gap-1"><span className="w-2 h-2 bg-blue-50"></span> Living Area</div>
      </div>
    </div>
  );
};

export default BlueprintView;
