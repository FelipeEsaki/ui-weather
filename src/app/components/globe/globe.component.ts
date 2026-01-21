import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';
import Globe from 'globe.gl';
import { Subject, takeUntil } from 'rxjs';
import { WeatherService } from '../../services/weather/weather.service';

type LatLng = { lat: number; lng: number };

@Component({
  selector: 'app-globe',
  templateUrl: './globe.component.html',
  styleUrls: ['./globe.component.scss']
})
export class GlobeComponent implements AfterViewInit, OnDestroy {
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLDivElement>;

  private globe!: any;
  private ro?: ResizeObserver;
  private intervalId?: number;

  private readonly _destroy$ = new Subject<void>();

  constructor(
   private zone: NgZone,
   private readonly _weatherService: WeatherService
  ) {}

  ngAfterViewInit(): void {
    this._weatherService.weather$
      .pipe(takeUntil(this._destroy$))
      .subscribe({
        next: (res) => {
          const { lat, lon } = res?.current?.coords ?? {};

          if (lat == null || lon == null) return;

          // move o globo para as coordenadas passadas
          this.flyTo(lat, lon);
        }
      })

    this.zone.runOutsideAngular(() => {
      // cria o globo
      this.globe = new (Globe as any)(this.host.nativeElement);
      
      const controls = this.globe.controls()
      controls.enableZoom = false

      // configurações visuais
      this.globe
        .globeImageUrl('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg')
        .bumpImageUrl('https://unpkg.com/three-globe/example/img/earth-topology.png')
        .backgroundColor('rgba(0,0,0,0)');

      // configura blob
      this.globe
        .htmlElementsData([])
        .htmlLat('lat')
        .htmlLng('lng')
        .htmlElement(() => {
          const el = document.createElement('div');
          el.className = 'pulse-blob';
          return el;
        });

      // fit + posição inicial
      requestAnimationFrame(() => {
        this.fit();
        this.globe.pointOfView({ lat: -14.2, lng: -51.9, altitude: 2.2 }, 0);
      });

      // responsivo
      this.ro = new ResizeObserver(() => this.fit());
      this.ro.observe(this.host.nativeElement);
    });
  }

  ngOnDestroy(): void {
    this.ro?.disconnect();
    if (this.intervalId) window.clearInterval(this.intervalId);
    this._destroy$.next()
    this._destroy$.complete()
  }

  flyTo(lat: number, lng: number): void {
    if (!this.globe) return;

    if (lng > 180) lng -= 360;

    this.setBlob({ lat, lng });

    this.globe.pointOfView({ lat, lng, altitude: 1.8 }, 1100);
  }

  private setBlob(p: LatLng): void {
    this.globe.htmlElementsData([p]);
  }

  private fit(): void {
    if (!this.globe) return;

    const el = this.host.nativeElement;
    const w = el.clientWidth;
    const h = el.clientHeight;

    if (!w || !h) return;

    this.globe.width(w);
    this.globe.height(h);
  }
}
