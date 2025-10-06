import { TestBed } from '@angular/core/testing';
import { PhaseService, Phase, CreatePhaseRequest } from './phase.service';
import { ApiService } from '../api/api.service';
import { of } from 'rxjs';

describe('PhaseService', () => {
  let service: PhaseService;
  let apiService: jasmine.SpyObj<ApiService>;

  beforeEach(() => {
    const apiSpy = jasmine.createSpyObj('ApiService', ['get', 'post', 'put', 'delete']);

    TestBed.configureTestingModule({
      providers: [
        PhaseService,
        { provide: ApiService, useValue: apiSpy }
      ]
    });
    
    service = TestBed.inject(PhaseService);
    apiService = TestBed.inject(ApiService) as jasmine.SpyObj<ApiService>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get phases for tournament', () => {
    const mockPhases: Phase[] = [{
      id: '1',
      tournamentId: 'tournament-1',
      name: 'Group Stage',
      type: 'group',
      status: 'pending',
      order: 1,
      settings: { groupSize: 4 },
      createdAt: new Date(),
      updatedAt: new Date()
    }];
    const mockResponse = { data: mockPhases, success: true };
    apiService.get.and.returnValue(of(mockResponse));

    service.getPhases('tournament-1').subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    expect(apiService.get).toHaveBeenCalledWith('/phases/tournament/tournament-1');
  });

  it('should create phase', () => {
    const createRequest: CreatePhaseRequest = {
      tournamentId: 'tournament-1',
      name: 'Group Stage',
      type: 'group',
      order: 1,
      settings: { groupSize: 4 }
    };
    const mockResponse = { data: { ...createRequest, id: '1' }, success: true };
    apiService.post.and.returnValue(of(mockResponse));

    service.createPhase(createRequest).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    expect(apiService.post).toHaveBeenCalledWith('/phases', createRequest);
  });

  it('should start phase', () => {
    const mockResponse = { success: true };
    apiService.post.and.returnValue(of(mockResponse));

    service.startPhase('1').subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    expect(apiService.post).toHaveBeenCalledWith('/phases/1/start', {});
  });

  it('should generate bracket', () => {
    const mockResponse = { data: { bracket: 'generated' }, success: true };
    apiService.post.and.returnValue(of(mockResponse));

    service.generateBracket('1').subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    expect(apiService.post).toHaveBeenCalledWith('/phases/1/generate-bracket', {});
  });
});