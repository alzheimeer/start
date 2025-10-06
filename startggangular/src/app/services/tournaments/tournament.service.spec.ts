import { TestBed } from '@angular/core/testing';
import { TournamentService, Tournament, CreateTournamentRequest } from './tournament.service';
import { ApiService } from '../api/api.service';
import { of } from 'rxjs';

describe('TournamentService', () => {
  let service: TournamentService;
  let apiService: jasmine.SpyObj<ApiService>;

  beforeEach(() => {
    const apiSpy = jasmine.createSpyObj('ApiService', ['get', 'post', 'put', 'delete']);

    TestBed.configureTestingModule({
      providers: [
        TournamentService,
        { provide: ApiService, useValue: apiSpy }
      ]
    });
    
    service = TestBed.inject(TournamentService);
    apiService = TestBed.inject(ApiService) as jasmine.SpyObj<ApiService>;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get tournaments', () => {
    const mockResponse = {
      data: [],
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0
    };
    apiService.get.and.returnValue(of(mockResponse));

    service.getTournaments().subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    expect(apiService.get).toHaveBeenCalledWith('/tournaments', undefined);
  });

  it('should get tournament by id', () => {
    const mockTournament: Tournament = {
      id: '1',
      name: 'Test Tournament',
      game: 'Test Game',
      startDate: new Date(),
      maxParticipants: 16,
      currentParticipants: 0,
      status: 'draft',
      format: 'single_elimination',
      isPublic: true,
      createdBy: 'user1',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const mockResponse = { data: mockTournament, success: true };
    apiService.get.and.returnValue(of(mockResponse));

    service.getTournament('1').subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    expect(apiService.get).toHaveBeenCalledWith('/tournaments/1');
  });

  it('should create tournament', () => {
    const createRequest: CreateTournamentRequest = {
      name: 'New Tournament',
      game: 'Test Game',
      startDate: new Date(),
      maxParticipants: 16,
      format: 'single_elimination',
      isPublic: true
    };
    const mockResponse = { data: { ...createRequest, id: '1' }, success: true };
    apiService.post.and.returnValue(of(mockResponse));

    service.createTournament(createRequest).subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    expect(apiService.post).toHaveBeenCalledWith('/tournaments', createRequest);
  });

  it('should join tournament', () => {
    const mockResponse = { success: true };
    apiService.post.and.returnValue(of(mockResponse));

    service.joinTournament('1').subscribe(response => {
      expect(response).toEqual(mockResponse);
    });

    expect(apiService.post).toHaveBeenCalledWith('/tournaments/1/join', {});
  });
});